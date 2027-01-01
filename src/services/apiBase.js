const DIRECT_API_ORIGIN = 'https://api.ayurvedasidhi.com';
const DIRECT_API_PREFIX = '/pratyaksh';
const DIRECT_UPLOAD_ORIGIN = 'https://portal.pratyakshayurveda.in';

export function isTrustedFirstPartyApiUrl(url) {
  return (
    (url.origin === window.location.origin && url.pathname.startsWith('/api/')) ||
    (url.origin === DIRECT_API_ORIGIN && url.pathname.startsWith(`${DIRECT_API_PREFIX}/api/`))
  );
}

export function resolveApiUrl(input) {
  if (typeof input !== 'string') return input;
  if (!input.startsWith('/api/')) return input;
  if (typeof window === 'undefined') return input;
  const host = window.location.hostname;
  if (!host.endsWith('.vercel.app')) return input;

  // The direct route avoids the shared proxy address, but the browser may only use it
  // when the API accepts this site. Until that is confirmed, use this site's own /api path.
  return directRouteConfirmed() ? `${DIRECT_API_ORIGIN}${DIRECT_API_PREFIX}${input}` : input;
}

const ROUTE_KEY = 'ayur_api_direct_ok';
const ROUTE_TTL_MS = 24 * 60 * 60 * 1000;
let directOk = null;

function directRouteConfirmed() {
  if (directOk === null) {
    try { directOk = Date.now() - (Number(localStorage.getItem(ROUTE_KEY)) || 0) < ROUTE_TTL_MS; } catch { directOk = false; }
  }
  return directOk;
}

// A plain public request: the browser lets us read the reply only if the API accepts this site.
export async function checkDirectRoute() {
  if (typeof window === 'undefined' || !window.location.hostname.endsWith('.vercel.app')) return false;
  try {
    const reply = await fetch(`${DIRECT_API_ORIGIN}${DIRECT_API_PREFIX}/api/public/auth/providers`, { credentials: 'omit', signal: AbortSignal.timeout(8000) });
    directOk = reply.ok;
  } catch {
    directOk = false;
  }
  try {
    if (directOk) localStorage.setItem(ROUTE_KEY, String(Date.now()));
    else localStorage.removeItem(ROUTE_KEY);
  } catch {}
  return directOk;
}

export function resolveAssetUrl(src, fallback = '') {
  const raw = (src || '').trim();
  if (!raw) return fallback;
  if (/^https?:\/\//i.test(raw)) return raw;
  const clean = raw.replace(/^\/+/, '').replace(/^assets\/+(?=upload\/)/, ''); // other files really live in /assets
  if (clean.startsWith('upload/')) {
    return `${DIRECT_UPLOAD_ORIGIN}/${clean}`;
  }
  return `/${clean}`;
}
