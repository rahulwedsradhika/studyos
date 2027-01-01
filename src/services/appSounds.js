// AyurPath's interface sounds. Every file is loaded only when needed.
import { useSyncExternalStore } from 'react';
import { createAppSoundEngine } from './appSoundEngine.js';

const urls = import.meta.glob('../assets/audio/*.{wav,mp3}', { eager: true, query: '?url', import: 'default' });
const assets = Object.fromEntries(Object.entries(urls).map(([path, url]) => [path.match(/([^/]+)\.\w+$/)[1], url]));
export const appSoundEngine = createAppSoundEngine({ assets, levels: { start: { gain: 0.42, skip: 0.19 } },
  fetchAudio: async url => { const response = await fetch(url); if (!response.ok) throw Error('Sound unavailable'); return response.arrayBuffer(); },
  makeContext: () => new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }), visible: () => !document.hidden });

// Sounds are on unless this device turned them off.
const KEY = 'ayur_pref_sounds', listeners = new Set();
let on = true;
try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* storage unavailable: sounds stay on */ }
appSoundEngine.configure(on);
export function setAppSounds(value) {
  on = Boolean(value);
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* applies until the page closes */ }
  appSoundEngine.configure(on);
  if (on) { appSoundEngine.unlock(); playAppSound('success'); }
  listeners.forEach(fn => fn());
}
const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export const useAppSounds = () => useSyncExternalStore(subscribe, () => on);
export const playAppSound = name => { void appSoundEngine.play(name); };
