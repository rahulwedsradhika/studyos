// Three voices, so nothing blocks anything else:
//  • touch  – taps, choices, page changes: always answers the finger, the newest one wins
//  • event  – correct, wrong, saved, message, goal…: one at a time, the more important one wins
//  • long   – battle music, win/defeat, rank reveal: stops on screen change, background, mute or account change
// `levels` brings every file to a similar loudness and skips silence at the start of a file.
export const TOUCH_SOUNDS = ['touch', 'tap', 'select', 'navigate', 'open', 'close', 'on', 'off', 'tick'];
export const SOUND_PRIORITY = { touch: 1, tap: 1, select: 1, close: 1, on: 2, off: 2, navigate: 2, open: 2, tick: 2,
  save: 3, unsave: 3, download: 3, notice: 3, prompt: 3, success: 3, error: 3, sent: 3, message: 3, hurry: 3,
  start: 4, correct: 4, retry: 4, pro: 4, report: 4, mistakes: 4, goal: 5, streak: 6, complete: 6, level: 7 };
export const LONG_SOUNDS = ['finding1', 'finding2', 'finding3', 'finding4', 'battleWin', 'battleDefeat', 'rank'];

export function createAppSoundEngine({ assets, levels = {}, fetchAudio, makeContext, now = () => Date.now(), visible = () => true, maxDelay = 1200 }) {
  let enabled = false, allowed = true, context = null, generation = 0, longVoice = null, longGeneration = 0, lastReward = -Infinity;
  const voices = { touch: null, event: null }, files = new Map(), buffers = new Map(), lastPlayed = new Map(), lastOf = { touch: -Infinity, event: -Infinity };
  const quietly = fn => { try { fn(); } catch { /* already stopped */ } };
  const halt = name => { const voice = voices[name]; voices[name] = null; if (voice) quietly(() => voice.source.stop()); };

  function stopLong() { longGeneration++; if (longVoice) { const { source } = longVoice; longVoice = null; quietly(() => source.stop()); } }
  function stop() { generation++; halt('touch'); halt('event'); stopLong(); }
  function configure(value) { const next = value === true; if (enabled !== next) { enabled = next; if (!next) stop(); } }
  function setAllowed(value) { allowed = !!value; if (!allowed) stop(); }

  // Downloads happen before the first tap; a browser only lets sound play after one.
  const file = name => {
    if (!files.has(name)) files.set(name, fetchAudio(assets[name]).catch(() => { files.delete(name); return null; }));
    return files.get(name);
  };
  const prefetch = names => { if (enabled) names.forEach(name => assets[name] && file(name)); };
  const buffer = name => {
    if (!buffers.has(name)) buffers.set(name, file(name).then(bytes => bytes && context.decodeAudioData(bytes.slice(0))).catch(() => null)
      .then(audio => { if (!audio) buffers.delete(name); return audio; }));
    return buffers.get(name);
  };
  function unlock() {
    if (!enabled || !allowed || !visible()) return;
    quietly(() => { context ??= makeContext(); if (context.state !== 'running') void context.resume().catch(() => {}); });
  }
  const may = name => enabled && allowed && context && visible() && assets[name];
  // The very first tap also wakes the audio device: wait for it briefly instead of losing that sound.
  async function awake() {
    if (context.state === 'running') return true;
    await Promise.race([Promise.resolve(context.resume()).catch(() => {}), new Promise(done => setTimeout(done, 300))]);
    return context.state === 'running';
  }

  async function play(name) {
    if (!may(name)) return false;
    const kind = TOUCH_SOUNDS.includes(name) ? 'touch' : 'event', priority = SOUND_PRIORITY[name] || 1;
    const requested = now(), version = generation, again = kind === 'touch' ? 45 : 140;
    if (requested - (lastPlayed.get(name) ?? -Infinity) < again) return false;
    const [audio, running] = await Promise.all([buffer(name), awake()]);
    if (!audio || !running || version !== generation || !may(name) || now() - requested > (kind === 'touch' ? 400 : maxDelay)) return false;
    const time = now(), current = voices[kind];
    if (time - (lastPlayed.get(name) ?? -Infinity) < again) return false;
    if (kind === 'touch' && current && time - lastOf.touch < 60 && current.priority >= priority) return false;
    if (kind === 'event' && current && current.priority > priority) return false;
    if (priority >= 5 && time - lastReward < 1500) return false;
    halt(kind);
    try {
      const entry = begin(audio, name, () => { if (voices[kind] === entry) voices[kind] = null; }, priority);
      voices[kind] = entry; lastOf[kind] = time; lastPlayed.set(name, time); if (priority >= 5) lastReward = time;
      return true;
    } catch { return false; }
  }
  function begin(audio, name, ended, priority, { loop = false, seconds = 0 } = {}) {
    const { gain = 1, skip = 0 } = levels[name] ?? {}, source = context.createBufferSource(), level = context.createGain(), at = context.currentTime || 0;
    source.buffer = audio; level.gain.value = gain; source.connect(level); level.connect(context.destination);
    source.onended = () => { ended(); source.disconnect(); level.disconnect(); };
    if (loop) { source.loop = true; source.loopStart = skip; source.loopEnd = audio.duration; }
    source.start(at, skip);
    if (seconds > 0 && (loop || audio.duration - skip > seconds)) { // end early with a gentle fade
      const fade = Math.min(1.2, seconds / 2);
      quietly(() => { level.gain.setValueAtTime(gain, at + seconds - fade); level.gain.linearRampToValueAtTime(0.0001, at + seconds); });
      source.stop(at + seconds);
    }
    return { source, name, priority };
  }
  /** One long sound at a time; loop for matchmaking music, maxSeconds to end early. */
  async function playLong(name, { loop = false, maxSeconds = 0 } = {}) {
    if (!may(name)) return false;
    stopLong();
    const version = longGeneration, [audio, running] = await Promise.all([buffer(name), awake()]);
    if (!audio || !running || version !== longGeneration || !may(name)) return false;
    try { const entry = begin(audio, name, () => { if (longVoice === entry) longVoice = null; }, 9, { loop, seconds: maxSeconds }); longVoice = entry; return true; } catch { return false; }
  }
  return { configure, setAllowed, unlock, prefetch, play, playLong, stopLong, longPlaying: () => longVoice?.name || null, stop };
}

/** Which sound a tapped control makes. null = the control plays its own sound (theme, save) when it is done. */
export function controlSound(element, currentUrl) {
  if (!element) return 'touch';
  if (element.closest('[data-sound="none"],[inert]')) return null;
  if (element.matches(':disabled') || element.getAttribute('aria-disabled') === 'true') return 'touch';
  const explicit = element.closest('[data-sound]')?.getAttribute('data-sound');
  if (explicit) return explicit;
  const role = element.getAttribute('role'), label = (element.getAttribute('aria-label') || element.textContent || '').trim();
  if (element.tagName === 'INPUT') return /^(checkbox|radio)$/.test(element.type) ? null : /^(button|submit)$/.test(element.type) ? 'tap' : 'touch';
  if (element.matches('.theme-toggle,.hx-theme,.settings-theme,.ac-theme-opt') || /^(?:Switch to (?:light|dark) mode|Use (?:light|dark) theme|Light mode|Dark mode)$/i.test(label)) return null;
  if (element.tagName === 'BUTTON' && element.querySelector('.lucide-bookmark') || /^(?:save (?:note|document|shloka|question|resource|this question)|saved$|unsave|remove.*saved|bookmark)/i.test(label) && element.tagName === 'BUTTON') return null;
  if (role === 'switch' || role === 'checkbox') return element.getAttribute('aria-checked') === 'true' ? 'off' : 'on';
  if (element.matches('summary')) return element.parentElement?.open ? 'close' : 'open';
  if (/^(?:close|not now|cancel)\b/i.test(label)) return 'close';
  if (element.hasAttribute('aria-expanded')) return element.getAttribute('aria-expanded') === 'true' ? 'close' : 'open';
  if (element.tagName === 'A') {
    try { const target = new URL(element.href, currentUrl); if (target.href !== new URL(currentUrl).href) return 'navigate'; } catch { /* not an address */ }
    return 'tap';
  }
  if (role === 'tab') return element.getAttribute('aria-selected') === 'true' ? 'tap' : 'navigate';
  if (role === 'radio' || role === 'option' || element.hasAttribute('aria-pressed')) return 'select';
  return 'tap';
}

/** Which sound a newly shown piece of the page makes: a failure, a confirmation or a popup. */
export function appearedSound(element) {
  const shown = item => !item.closest('[inert],[aria-hidden="true"]'); // e.g. the closed menu is always in the page
  const has = selector => (element.matches(selector) && shown(element)) || [...element.querySelectorAll(selector)].some(shown);
  if (element.closest('[data-sound="none"]')) return null;
  if (has('[role="alert"],.prep-toast.is-error')) return 'error';
  if (has('.ac-note.is-ok,.prep-toast')) return 'success';
  if (has('.au-shell')) return 'prompt';
  if (has('[role="alertdialog"]:not(.bti),[aria-modal="true"],.ex-dialog,.ck-lightbox,.ck-menu')) return 'open';
  return null;
}

export function achievementSound(before, after) {
  if (!before || !after) return null;
  if (Number(after.level?.level) > Number(before.level?.level)) return 'level';
  if (!before.streak?.activeToday && after.streak?.activeToday) return Number(after.streak.count) > 1 ? 'streak' : 'goal';
  return null;
}
