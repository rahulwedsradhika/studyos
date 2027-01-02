// Loads notes for the reader and for the Download button (noteDownload.js).
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.min.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import rendererUrl from 'pdfjs-dist/legacy/build/pdf.renderer.min.mjs?url';
import { studentFetch } from './studentFetch';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
pdfjs.GlobalWorkerOptions.rendererSrc = rendererUrl; // pages are drawn in the background, so scrolling stays smooth

// Start both helpers now, while the file is still on its way.
let worker = null;
const helper = () => { if (!worker || worker.destroyed) worker = new pdfjs.PDFWorker(); return worker; };
if (typeof Worker !== 'undefined') { helper(); fetch(rendererUrl).catch(() => {}); }

// The last notes stay open in memory, so going back to them is instant. Gone when the page is closed.
const KEEP = 3, opened = new Map();

// Notes are small (mostly under 1 MB): one request is faster than asking for single pages.
async function fetchNote(noteId, tell) {
  const response = await studentFetch(`/api/student/notes/${encodeURIComponent(noteId)}/file`);
  if (!response.ok) throw Object.assign(new Error('Notes not available'), { status: response.status });
  const total = Number(response.headers.get('content-length')) || 0;
  if (!response.body?.getReader) return new Uint8Array(await response.arrayBuffer());
  const reader = response.body.getReader(), parts = [];
  let size = 0;
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    parts.push(part.value); size += part.value.length;
    if (total) tell(Math.min(99, Math.round(size / total * 100)));
  }
  const data = new Uint8Array(size);
  let at = 0;
  for (const part of parts) { data.set(part, at); at += part.length; }
  return data;
}

export function openNote(noteId, onProgress) {
  const key = `${noteId} ${localStorage.getItem('ayur_admin_token') || localStorage.getItem('ayur_auth_token') || ''}`;
  let entry = opened.get(key);
  if (entry) { opened.delete(key); opened.set(key, entry); if (onProgress) { entry.listeners.add(onProgress); onProgress(entry.progress); } return entry.promise; }
  entry = { progress: 0, listeners: new Set(onProgress ? [onProgress] : []), task: null, held: 0 };
  const tell = value => { entry.progress = value; entry.listeners.forEach(listener => listener(value)); };
  entry.promise = fetchNote(noteId, tell).then(data => {
    entry.task = pdfjs.getDocument({ data, worker: helper(), cMapUrl: '/pdfjs/cmaps/', standardFontDataUrl: '/pdfjs/standard_fonts/', wasmUrl: '/pdfjs/wasm/', iccUrl: '/pdfjs/iccs/' });
    return entry.task.promise;
  }).finally(() => entry.listeners.clear());
  opened.set(key, entry);
  entry.promise.catch(() => { if (opened.get(key) === entry) opened.delete(key); });
  for (const [old, oldEntry] of opened) { if (opened.size <= KEEP) break; if (oldEntry.held) continue; opened.delete(old); oldEntry.promise.then(() => oldEntry.task.destroy(), () => {}); }
  return entry.promise;
}

/** The whole PDF, from the same request as reading: a note that is already open is not fetched again. */
export async function noteData(noteId, onProgress) {
  const pdf = openNote(noteId, onProgress), entry = [...opened.values()].find(item => item.promise === pdf);
  entry.held += 1; // stays open until the copy is made
  try { return await (await pdf).getData(); } finally { entry.held -= 1; }
}

export function noteError(error) {
  const status = error?.status;
  if (status === 401) return 'Your sign-in has ended. Sign in again to open notes.';
  if (status === 403) return 'Your membership does not include these notes.';
  if (status === 404) return 'These notes were not found.';
  if (error?.name === 'InvalidPDFException') return 'This file is damaged and cannot be opened.';
  return 'The notes could not be loaded. Check your internet and try again.';
}
