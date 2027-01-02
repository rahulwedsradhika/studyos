// Saves a note as a PDF on the student's device. The file comes the same way as for reading (the student's own sign-in),
// so nobody can download a note they may not open, and a note that is already open is not fetched twice.
import { useSyncExternalStore } from 'react';
import { inTelegram, tell } from './telegram.js';

const BYTES = 180; // phones allow 255 bytes in a file name; one Hindi letter takes three

/** "Rasa / Panchak.pdf" becomes "Rasa Panchak.pdf" */
export function noteFileName(title) {
  const clean = String(title || '').normalize('NFC')
    .replace(/(pratyaksha?m?[\s_-]*ayurved(?:am|a)?|प्रत्यक्ष\s*आयुर्वेद)/gi, ' ')
    .replace(/\.pdf\s*$/i, '').replace(/[\\/:*?"<>|\p{Cc}\u200e\u200f\u202a-\u202e]+/gu, ' ')
    .replace(/\s+/g, ' ').replace(/^[\s.,_|–—-]+|[\s.,_|–—-]+$/g, '');
  let name = '', size = 0;
  for (const letter of clean) { size += new TextEncoder().encode(letter).length; if (size > BYTES) break; name += letter; }
  return `${name.trim() || 'Lecture notes'}.pdf`;
}

/** Demo links only read notes. */
export const mayDownload = token => Boolean(token) && !String(token).startsWith('demo_');
const signedIn = () => { try { return localStorage.getItem('ayur_admin_token') || localStorage.getItem('ayur_auth_token') || ''; } catch { return ''; } };
export const canDownloadNotes = () => mayDownload(signedIn());

/**
 * How this browser can keep a file: 'file' = its own downloads, 'share' = the iPhone's "Save to Files" sheet,
 * 'outside' = not at all. Telegram and other apps that show pages inside themselves drop downloads without a word.
 */
export function saveWay({ ua = '', touch = 0, standalone = false, telegram = false, shares = false }) {
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  const inside = telegram || (apple ? !standalone && !/Safari\//.test(ua) : /Android.*; wv\)/.test(ua));
  if (apple && (inside || standalone) && shares) return 'share';
  return inside ? 'outside' : 'file';
}
function wayHere() {
  let shares = false;
  try { shares = Boolean(navigator.canShare?.({ files: [new File(['%PDF-'], 'notes.pdf', { type: 'application/pdf' })] })); } catch { /* cannot share files */ }
  return saveWay({ ua: navigator.userAgent, touch: navigator.maxTouchPoints, standalone: navigator.standalone === true,
    telegram: inTelegram() || Boolean(window.TelegramWebviewProxy), shares });
}

// One job for each note, so its button in the list and the one in the reader always show the same.
const IDLE = Object.freeze({ phase: 'idle', progress: 0, text: '', action: 'Download' });
const jobs = new Map(), listeners = new Set();
const set = (noteId, job) => { if (job) jobs.set(noteId, job); else jobs.delete(noteId); listeners.forEach(run => run()); };
const subscribe = run => { listeners.add(run); return () => listeners.delete(run); };
export const useNoteDownload = noteId => useSyncExternalStore(subscribe, () => jobs.get(noteId) || IDLE);
/** Takes an old message away; a running download goes on. */
export const clearNoteDownload = noteId => { const phase = jobs.get(noteId)?.phase; if (phase && phase !== 'busy') set(noteId, null); };

function finish(noteId) {
  const done = { phase: 'done', progress: 100, text: 'Downloaded. Look in your Downloads folder.', action: 'Downloaded' };
  set(noteId, done);
  import('./appSounds.js').then(sounds => sounds.playAppSound('save')).catch(() => {});
  setTimeout(() => { if (jobs.get(noteId) === done) set(noteId, null); }, 5000);
}

function keep(blob, name) {
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = name; link.hidden = true;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 120000); // a slow phone may still be writing a large file
}

async function share(noteId, file) {
  try { await navigator.share({ files: [file] }); set(noteId, null); } catch (problem) {
    if (problem?.name === 'AbortError') set(noteId, null); // closed by the student
    // The phone only opens its sheet right after a tap. After a long download, ask for one more.
    else set(noteId, { phase: 'ready', progress: 100, text: 'The PDF is ready. Tap Save file.', action: 'Save file', file });
  }
}

export async function downloadNote(noteId, title) {
  const job = jobs.get(noteId);
  if (!noteId || job?.phase === 'busy' || job?.phase === 'done' || !canDownloadNotes()) return;
  if (job?.phase === 'ready') { await share(noteId, job.file); return; }
  const way = wayHere();
  if (way === 'outside') {
    const telegram = inTelegram();
    if (job?.phase === 'outside' && telegram) tell('web_app_open_link', { url: window.location.href, ...(/Android/.test(navigator.userAgent) ? { try_browser: 'chrome' } : {}) }, '6.1');
    else set(noteId, { phase: 'outside', progress: 0, action: telegram ? 'Open browser' : 'Download',
      text: telegram ? 'Telegram cannot save files. Open this page in your browser, sign in there and download it.'
        : 'This app cannot save files. Open its menu, choose "Open in browser", and download the notes there.' });
    return;
  }
  const show = progress => set(noteId, { phase: 'busy', progress, text: '', action: progress ? `${progress}%` : 'Downloading' });
  show(0);
  let engine = null;
  try {
    engine = await import('./pdfEngine.js');
    const data = await engine.noteData(noteId, show), name = noteFileName(title);
    if (way === 'share') await share(noteId, new File([data], name, { type: 'application/pdf' }));
    else { keep(new Blob([data], { type: 'application/pdf' }), name); finish(noteId); }
  } catch (problem) {
    const known = [401, 403, 404].includes(problem?.status) || problem?.name === 'InvalidPDFException';
    set(noteId, { phase: 'failed', progress: 0, action: 'Try again',
      text: known && engine ? engine.noteError(problem) : 'The download did not finish. Check your internet and try again.' });
  }
}
