// Phones: when a lecture goes full screen, with Bunny's own button, turn the screen
// sideways even if auto-rotate is off, and give the orientation back on exit.
// Android browsers allow this. iPhones play lectures in their own player.
const isPhone = () => window.matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600;
const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;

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
