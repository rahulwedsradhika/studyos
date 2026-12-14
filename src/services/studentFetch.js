import { isTrustedFirstPartyApiUrl, resolveApiUrl } from './apiBase';

const CACHEABLE_CATALOG_PREFIXES = [
  '/api/category/active',
  '/api/course',
  '/api/test-series',
  '/api/student/myTestSeries',
  '/api/membership/plans'
];
const CATALOG_CACHE_TTL_MS = 30000;
const LOCAL_STALE_TTL_MS = 5 * 60 * 1000;
const catalogCache = new Map();

function readLocalCatalogCache(key) {
  try {
    const raw = localStorage.getItem(`ayur_cat_v1_${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.body !== 'string' || !parsed.at) return null;
    if (Date.now() - parsed.at > LOCAL_STALE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeLocalCatalogCache(key, body, status) {
  try {
    localStorage.setItem(`ayur_cat_v1_${key}`, JSON.stringify({ body, status, at: Date.now() }));
  } catch {}
}

// Send first-party sessions only to this site's API, never to external providers.
export async function studentFetch(input, options = {}) {
  const method = (options.method || (typeof input !== 'string' ? input.method : 'GET') || 'GET').toUpperCase();
  const isCacheableCatalogGet =
    method === 'GET' &&
    typeof input === 'string' &&
    !options.cache &&
    CACHEABLE_CATALOG_PREFIXES.some((prefix) => input.startsWith(prefix));

  const resolvedInput = resolveApiUrl(input, method);
  const url = new URL(typeof resolvedInput === 'string' ? resolvedInput : resolvedInput.url, window.location.href);
  const headers = new Headers(options.headers || (typeof input !== 'string' ? input.headers : undefined));
  const token = localStorage.getItem('ayur_admin_token') || localStorage.getItem('ayur_auth_token');
  if (token && isTrustedFirstPartyApiUrl(url)) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (isCacheableCatalogGet) {
    const mem = catalogCache.get(input) || readLocalCatalogCache(input);
    if (mem) {
      if (!catalogCache.has(input)) catalogCache.set(input, mem);
      if (Date.now() - mem.at > CATALOG_CACHE_TTL_MS) {
        // Stale-while-revalidate silently in background
        window.fetch(resolvedInput, { ...options, headers }).then((r) => {
          if (!r.ok) return;
          r.text().then((body) => {
            const entry = { body, status: r.status, at: Date.now() };
            catalogCache.set(input, entry);
            writeLocalCatalogCache(input, body, r.status);
          }).catch(() => {});
        }).catch(() => {});
      }
      return new Response(mem.body, {
        status: mem.status,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }

  const canRetry = method === 'GET' && !options.signal;
  const maxAttempts = canRetry ? 3 : 1;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = options.signal ? null : setTimeout(() => controller.abort(), 10000);
    try {
      const response = await window.fetch(resolvedInput, { ...options, headers, signal: options.signal || controller.signal });
      if (timer) clearTimeout(timer);
      if (canRetry && attempt < maxAttempts - 1 && [429, 502, 503, 504].includes(response.status)) {
        const delayMs = response.status === 429 ? (attempt === 0 ? 900 : 2000) : (attempt === 0 ? 350 : 800);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      if (isCacheableCatalogGet && response.ok) {
        const cloned = response.clone();
        cloned.text().then((body) => {
          if (catalogCache.size >= 40) catalogCache.delete(catalogCache.keys().next().value);
          catalogCache.set(input, { body, status: response.status, at: Date.now() });
          writeLocalCatalogCache(input, body, response.status);
        }).catch(() => {});
      }
      return response;
    } catch (err) {
      if (timer) clearTimeout(timer);
      if (canRetry && attempt < maxAttempts - 1) {
        await new Promise((r) => setTimeout(r, attempt === 0 ? 350 : 800));
        continue;
      }
      throw err;
    }
  }
}
