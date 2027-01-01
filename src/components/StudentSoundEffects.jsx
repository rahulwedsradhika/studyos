// The student site's sounds, the same as in AyurPath: every tap, choice, page change, popup, message and failure.
// Sounds tied to one moment (question saved, test finished…) are played by that page.
import { useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { appSoundEngine, playAppSound } from '../services/appSounds';
import { TOUCH_SOUNDS, controlSound, appearedSound } from '../services/appSoundEngine';

const CONTROLS = 'button,a[href],input,summary,[role="button"],[role="switch"],[role="tab"],[role="radio"],[role="checkbox"],[role="option"]';
const QUIET = /^\/admin(\/|$)/;

export default function StudentSoundEffects() {
  const { pathname } = useLocation();
  useLayoutEffect(() => { appSoundEngine.setAllowed(!QUIET.test(pathname)); }, [pathname]);
  // Fetch the small sounds while the page is idle, so the first tap already answers at once.
  useEffect(() => {
    if (navigator.connection?.saveData) return undefined;
    const timer = setTimeout(() => appSoundEngine.prefetch([...TOUCH_SOUNDS, 'success', 'error', 'save', 'unsave']), 4000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    const unlock = event => { if (event.isTrusted) appSoundEngine.unlock(); };
    const click = event => {
      if (!event.isTrusted || event.button !== 0) return;
      const place = event.target;
      if (!place?.closest || place.closest('video,audio,iframe')) return;
      const control = place.closest(CONTROLS);
      // A label passes its tap on to its own checkbox or radio button, which then makes the sound.
      if (!control && place.closest('label')?.control?.matches('[type=checkbox],[type=radio]')) return;
      const name = !control && place.closest('[data-sound="none"]') ? null : controlSound(control, window.location.href);
      if (name) playAppSound(name);
    };
    const change = event => {
      const target = event.target;
      if (!event.isTrusted || target.disabled || target.closest('[data-sound="none"],[inert]')) return;
      if (target.matches('input[type="checkbox"]')) playAppSound(target.checked ? 'on' : 'off');
      else if (target.matches('select,input[type="radio"]')) playAppSound('select');
    };
    const observer = new MutationObserver(changes => {
      for (const { addedNodes } of changes) for (const node of addedNodes) {
        const name = node.nodeType === 1 && node.isConnected && appearedSound(node);
        if (name) { playAppSound(name); return; }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const stop = () => appSoundEngine.stop(), background = () => { if (document.hidden) stop(); };
    const listen = [['pointerdown', unlock], ['pointerup', unlock], ['keydown', unlock], ['click', click], ['change', change], ['visibilitychange', background]];
    listen.forEach(([type, fn]) => document.addEventListener(type, fn, true));
    window.addEventListener('pagehide', stop);
    return () => {
      observer.disconnect(); stop(); window.removeEventListener('pagehide', stop);
      listen.forEach(([type, fn]) => document.removeEventListener(type, fn, true));
    };
  }, []);
  return null;
}
