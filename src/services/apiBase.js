const DIRECT_API_ORIGIN = 'https://study-api.ayurvedasidhi.com';

const PUBLIC_EDGE_CACHEABLE_PREFIXES = [
  '/api/category/active',
  '/api/course',
  '/api/test-series',
  '/api/membership/plans',
  '/api/public/auth/providers',
  '/api/payment/razorpay/config'
];

export function isTrustedFirstPartyApiUrl(url) {
  return (
    url.pathname.startsWith('/api/') &&
    (url.origin === window.location.origin || url.origin === DIRECT_API_ORIGIN)
  );
}

export function resolveApiUrl(input, method = 'GET') {
  if (typeof input !== 'string') return input;
  if (!input.startsWith('/api/')) return input;
  const host = window.location.hostname;
  if (!host.endsWith('.vercel.app')) return input;

  const upperMethod = String(method || 'GET').toUpperCase();
  if (upperMethod === 'GET' && PUBLIC_EDGE_CACHEABLE_PREFIXES.some((prefix) => input.startsWith(prefix))) {
    // Let Vercel Edge CDN serve public catalog GETs from cache
    return input;
  }

  // Send dynamic/authenticated requests directly to Hostinger from the user's IP
  // to avoid all users sharing Vercel's proxy IP and triggering 429 rate limits.
  return `${DIRECT_API_ORIGIN}${input}`;
}
