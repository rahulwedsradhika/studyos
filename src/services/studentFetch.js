import { isTrustedFirstPartyApiUrl, resolveApiUrl } from './apiBase';
import { readSaved, writeSaved } from './savedData';

// Lists that change rarely. A saved copy is shown at once and refreshed behind it, so the next visit is up to date.
const CACHEABLE_CATALOG_PREFIXES = [
  '/api/category/active',
  '/api/course',
  '/api/test-series',
  '/api/student/myTestSeries',
  '/api/student/mySubjects/',
  '/api/student/myChapters/',
  '/api/membership/plans'
];
const CATALOG_CACHE_TTL_MS = 30000;
// The admin edits these lists, so there an old copy may be at most five minutes old.
const savedFor = () => window.location.hash?.startsWith('#/admin') ? 5 * 60 * 1000 : 24 * 60 * 60 * 1000;
const catalogCache = new Map(), refreshing = new Set();
let cacheOwner = null;

function remember(key, body, status) {
  if (catalogCache.size >= 40) catalogCache.delete(catalogCache.keys().next().value);
  catalogCache.set(key, { body, status, at: Date.now() });
  writeSaved(key, { body, status, at: Date.now() });
}
function recall(key, token) {
  if (cacheOwner !== token) { catalogCache.clear(); cacheOwner = token; } // another sign-in never sees these lists
  const saved = catalogCache.get(key) || readSaved(key);
  return saved?.body && Date.now() - saved.at < savedFor() ? saved : null;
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
    const mem = recall(input, token);
    if (mem) {
      if (!catalogCache.has(input)) catalogCache.set(input, mem);
      if (Date.now() - mem.at > CATALOG_CACHE_TTL_MS && !refreshing.has(input)) {
        refreshing.add(input);
        window.fetch(resolvedInput, { ...options, headers }).then(async r => {
          if (r.ok) remember(input, await r.text(), r.status);
          else if ([401, 403, 404].includes(r.status)) { catalogCache.delete(input); writeSaved(input, null); } // no longer allowed or gone
        }).catch(() => {}).finally(() => refreshing.delete(input));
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
          if (JSON.parse(body).status) remember(input, body, response.status);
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
