import { isTrustedFirstPartyApiUrl, resolveApiUrl } from './apiBase';

// Send first-party sessions only to this site's API, never to external providers.
export async function studentFetch(input, options = {}) {
  const method = (options.method || (typeof input !== 'string' ? input.method : 'GET') || 'GET').toUpperCase();
  const resolvedInput = resolveApiUrl(input, method);
  const url = new URL(typeof resolvedInput === 'string' ? resolvedInput : resolvedInput.url, window.location.href);
  const headers = new Headers(options.headers || (typeof input !== 'string' ? input.headers : undefined));
  const token = localStorage.getItem('ayur_admin_token') || localStorage.getItem('ayur_auth_token');
  if (token && isTrustedFirstPartyApiUrl(url)) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const canRetry = method === 'GET' && !options.signal;

  const maxAttempts = canRetry ? 3 : 1;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = options.signal ? null : setTimeout(() => controller.abort(), 20000);
    try {
      const response = await window.fetch(resolvedInput, { ...options, headers, signal: options.signal || controller.signal });
      if (timer) clearTimeout(timer);
      if (canRetry && attempt < maxAttempts - 1 && [429, 502, 503, 504].includes(response.status)) {
        const delayMs = response.status === 429 ? (attempt === 0 ? 900 : 2000) : (attempt === 0 ? 400 : 900);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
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
