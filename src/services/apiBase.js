const DIRECT_API_ORIGIN = 'https://study-api.ayurvedasidhi.com';
const DIRECT_UPLOAD_ORIGIN = 'https://portal.pratyakshayurveda.in';

export function isTrustedFirstPartyApiUrl(url) {
  return (
    url.pathname.startsWith('/api/') &&
    (url.origin === window.location.origin || url.origin === DIRECT_API_ORIGIN)
  );
}

export function resolveApiUrl(input) {
  if (typeof input !== 'string') return input;
  if (!input.startsWith('/api/')) return input;
  if (typeof window === 'undefined') return input;
  const host = window.location.hostname;
  if (!host.endsWith('.vercel.app')) return input;

  // Connect directly to the Hostinger backend without any proxy in between.
  return `${DIRECT_API_ORIGIN}${input}`;
}

export function resolveAssetUrl(src, fallback = '') {
  const raw = (src || '').trim();
  if (!raw) return fallback;
  if (/^https?:\/\//i.test(raw)) return raw;
  const clean = raw.replace(/^\/+/, '').replace(/^assets\/+/, '');
  if (clean.startsWith('upload/')) {
    return `${DIRECT_UPLOAD_ORIGIN}/${clean}`;
  }
  return `/${clean}`;
}
