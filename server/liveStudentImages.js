/**
 * Public uploaded curriculum assets: live origin first, local disk fallback.
 * This is NOT a proxy for authenticated media, Bunny video streams, or arbitrary URLs.
 */
const UPLOAD_BASE = 'https://portal.pratyakshayurveda.in/upload/';
const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'application/pdf']);
const MAX_ASSET_BYTES = 20 * 1024 * 1024;
const CACHE_TTL_MS = 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 120;
const MAX_CACHE_BYTES = 40 * 1024 * 1024;

const assetCache = new Map();
let assetCacheBytes = 0;
const inFlightAssets = new Map();

function getCachedAsset(key) {
  const entry = assetCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.at > CACHE_TTL_MS) {
    assetCache.delete(key);
    assetCacheBytes -= entry.buf.length;
    return null;
  }
  // Refresh LRU order
  assetCache.delete(key);
  assetCache.set(key, entry);
  return entry;
}

function setCachedAsset(key, contentType, buf) {
  if (buf.length > 5 * 1024 * 1024) return;
  const prev = assetCache.get(key);
  if (prev) {
    assetCache.delete(key);
    assetCacheBytes -= prev.buf.length;
  }
  while (assetCache.size >= MAX_CACHE_ENTRIES || assetCacheBytes + buf.length > MAX_CACHE_BYTES) {
    const oldestKey = assetCache.keys().next().value;
    if (!oldestKey) break;
    const oldest = assetCache.get(oldestKey);
    assetCache.delete(oldestKey);
    if (oldest) assetCacheBytes -= oldest.buf.length;
  }
  assetCache.set(key, { contentType, buf, at: Date.now() });
  assetCacheBytes += buf.length;
}

async function fetchUpstreamAsset(fetchImpl, filename) {
  const targetUrl = new URL(filename, UPLOAD_BASE);
  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const upstream = await fetchImpl(targetUrl, {
        method: 'GET',
        headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg,image/gif,application/pdf;q=0.9' },
        signal: AbortSignal.timeout(15000),
        redirect: 'follow'
      });
      if (upstream.status >= 500 && attempt === 0) continue;
      return upstream;
    } catch (err) {
      lastError = err;
      if (attempt === 0) await new Promise(r => setTimeout(r, 250));
    }
  }
  throw lastError || new Error('Upstream asset fetch failed');
}

export function createLiveUploadMiddleware({ fetchImpl = globalThis.fetch } = {}) {
  const mode = process.env.PRATYAKSH_CONTENT_MODE || (process.env.NODE_ENV === 'production' ? 'live-only' : 'live-first');
  return async function liveUpload(req, res, next) {
    if (req.method !== 'GET' || mode === 'local') return next();
    // Only publicly accessible content with simple path segments. Never proxy arbitrary hosts.
    const relative = req.path.replace(/^\/+/, '').replace(/^assets\/+/, '').replace(/^upload\/+/, '');
    if (!relative || relative.length > 250 || relative.split('/').some(x => x === '.' || x === '..') ||
        !/^[A-Za-z0-9_\-./%() ]+$/.test(relative)) {
      return res.status(400).json({ status: false, message: 'Invalid asset path' });
    }

    const cached = getCachedAsset(relative);
    if (cached) {
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('X-Content-Source', 'production-live-cache');
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(cached.buf);
    }

    try {
      const filename = relative.split('/').map(segment => encodeURIComponent(decodeURIComponent(segment))).join('/');
      let pending = inFlightAssets.get(filename);
      if (!pending) {
        pending = (async () => {
          const upstream = await fetchUpstreamAsset(fetchImpl, filename);
          if (!upstream.ok) {
            const err = new Error('Origin asset returned ' + upstream.status);
            err.httpStatus = upstream.status;
            throw err;
          }
          const contentType = (upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
          const size = Number(upstream.headers.get('content-length') || 0);
          if (!TYPES.has(contentType) || (size && size > MAX_ASSET_BYTES)) {
            const err = new Error('Unsupported media type or size');
            err.httpStatus = 415;
            throw err;
          }
          const buf = Buffer.from(await upstream.arrayBuffer());
          if (buf.length > MAX_ASSET_BYTES) {
            const err = new Error('Media is too large');
            err.httpStatus = 413;
            throw err;
          }
          setCachedAsset(relative, contentType, buf);
          return { contentType, buf };
        })().finally(() => {
          inFlightAssets.delete(filename);
        });
        inFlightAssets.set(filename, pending);
      }

      const { contentType, buf } = await pending;
      res.setHeader('Content-Type', contentType);
      res.setHeader('X-Content-Source', 'production-live');
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(buf);
    } catch (err) {
      if (err?.httpStatus === 401 || err?.httpStatus === 403) {
        return res.status(err.httpStatus).send('Media access requires authorization');
      }
      if (err?.httpStatus === 415) return res.status(415).send('Unsupported media type or size');
      if (err?.httpStatus === 413) return res.status(413).send('Media is too large');
      if (mode === 'live-only') return res.status(503).send('Media temporarily unavailable');
      // Development fallback: preserve existing static assets when source is offline.
      res.setHeader('X-Content-Source', 'local-snapshot');
      res.setHeader('X-Content-Stale', 'true');
      return next();
    }
  };
}
