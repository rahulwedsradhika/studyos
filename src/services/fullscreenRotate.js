// Phones: when a lecture goes full screen, from Bunny's own button or from ours, turn the screen
// sideways even if auto-rotate is off, and give the orientation back on exit.
// Android browsers allow this. iPhone Safari does not; LandscapeFrame turns the picture there instead.
const isPhone = () => window.matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600;
export const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;

async function onChange() {
  const orientation = window.screen?.orientation;
  if (!orientation?.lock || !isPhone()) return;
  try {
    if (fsElement()) await orientation.lock('landscape');
    else orientation.unlock?.();
  } catch { /* the browser refused: the video still fills the screen */ }
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('fullscreenchange', onChange);
  document.addEventListener('webkitfullscreenchange', onChange);
}

/** Full screen for one element. Returns false when the browser cannot do it. */
export async function enterFullscreen(element) {
  const request = element?.requestFullscreen || element?.webkitRequestFullscreen;
  if (!request) return false;
  // Some in-app browsers never answer the request, so do not wait for them longer than a moment.
  const noAnswer = new Promise(resolve => setTimeout(() => resolve(fsElement() === element), 1200));
  const asked = (async () => { await request.call(element, { navigationUI: 'hide' }); return true; })().catch(() => false);
  return Promise.race([asked, noAnswer]);
}

export function exitFullscreen() {
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  if (fsElement() && exit) exit.call(document)?.catch?.(() => {});
}
