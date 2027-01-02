// The site as a Telegram Mini App. Telegram opens the normal address and adds its own data behind the "#", where this
// site keeps the page name. App.jsx imports this file before the router, so that data is put away first.
// Messages follow https://core.telegram.org/api/web-events. They are sent directly, without Telegram's script, so the
// site also opens quickly where telegram.org itself is slow or blocked.
const KEY = '__telegram__initParams';
const decode = text => { try { return decodeURIComponent(text.replace(/\+/g, '%20')); } catch { return text; } };

/** Splits "#/tests?tgWebAppVersion=8.0" into the page ("/tests") and Telegram's data. null: not opened by Telegram. */
export function readLaunch(hash) {
  const text = String(hash || '').replace(/^#/, ''), mark = text.indexOf('?');
  const page = mark >= 0 ? text.slice(0, mark) : text.startsWith('/') ? text : '', query = mark >= 0 ? text.slice(mark + 1) : page ? '' : text;
  const params = {}, rest = [];
  for (const part of query.split('&').filter(Boolean)) {
    const at = part.indexOf('='), name = decode(at < 0 ? part : part.slice(0, at));
    if (name.startsWith('tgWebApp')) params[name] = at < 0 ? '' : decode(part.slice(at + 1)); else rest.push(part);
  }
  return Object.keys(params).length ? { page: page ? page + (rest.length ? `?${rest.join('&')}` : '') : '', params } : null;
}

export const atLeast = (version, wanted) => {
  const have = String(version || '6.0').split('.').map(Number), need = wanted.split('.').map(Number);
  return have[0] !== need[0] ? have[0] > need[0] : (have[1] || 0) >= (need[1] || 0);
};

/** Where a link must go inside Telegram: another site opens over the app, so the student can come back. */
export function linkMessage(href, here) {
  let url; try { url = new URL(href, here); } catch { return null; }
  if (!/^https?:$/.test(url.protocol) || url.origin === new URL(here).origin) return null;
  return /^(t\.me|telegram\.me)$/.test(url.hostname) ? ['web_app_open_tg_link', { path_full: url.pathname + url.search }] : ['web_app_open_link', { url: url.href }];
}

let params = null;
const listeners = new Map();

export const inTelegram = () => Boolean(params);

export function tell(event, data = '', since = '6.0') {
  if (!params || !atLeast(params.tgWebAppVersion, since)) return false;
  try {
    if (window.TelegramWebviewProxy) window.TelegramWebviewProxy.postEvent(event, JSON.stringify(data));
    else if (window.parent !== window) window.parent.postMessage(JSON.stringify({ eventType: event, eventData: data }), 'https://web.telegram.org');
    else return false;
    return true;
  } catch { return false; }
}

export function onTelegram(event, run) {
  listeners.set(event, run);
  return () => { if (listeners.get(event) === run) listeners.delete(event); };
}

function begin() {
  const launch = readLaunch(window.location.hash);
  if (launch) {
    params = launch.params;
    try { window.sessionStorage.setItem(KEY, JSON.stringify(params)); } catch { /* a reload then opens as the normal site */ }
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search + (launch.page ? `#${launch.page}` : ''));
  } else {
    try { params = JSON.parse(window.sessionStorage.getItem(KEY)); } catch { params = null; }
  }
  if (!params) return;
  document.documentElement.classList.add('in-telegram');
  const receiveEvent = (event, data) => listeners.get(event)?.(data);
  window.Telegram = { ...window.Telegram, WebView: { receiveEvent } };
  window.TelegramGameProxy = { receiveEvent };
  window.TelegramGameProxy_receiveEvent = receiveEvent;
  window.addEventListener('message', event => {
    if (event.source !== window.parent || event.origin !== 'https://web.telegram.org') return;
    try { const message = JSON.parse(event.data); if (message?.eventType) receiveEvent(message.eventType, message.eventData); } catch { /* not for us */ }
  });
  document.addEventListener('click', event => {
    const link = event.defaultPrevented ? null : event.target.closest?.('a[href]'), message = link && linkMessage(link.href, window.location.href);
    if (message && tell(...message, '6.1')) event.preventDefault();
  });
  tell('web_app_ready');
  tell('web_app_expand');
  tell('web_app_setup_swipe_behavior', { allow_vertical_swipe: false }, '7.7'); // scrolling a page must not close the app
}
if (typeof window !== 'undefined') begin();
