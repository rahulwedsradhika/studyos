// Loads notes page by page for the reader. The file is never turned into a link, a new tab or a saved copy.
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.min.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

// The last notes stay open in memory, so going back to them is instant. Gone when the page is closed.
const KEEP = 2, opened = new Map();

export function openNote(noteId, onProgress) {
  const token = localStorage.getItem('ayur_admin_token') || localStorage.getItem('ayur_auth_token') || '', key = `${noteId} ${token}`;
  let entry = opened.get(key);
  if (entry) { opened.delete(key); opened.set(key, entry); return entry.promise; }
  const task = pdfjs.getDocument({
    // This site's own address (not the direct API one): only here may the browser read the sizes needed to fetch single pages.
    url: new URL(`/api/student/notes/${encodeURIComponent(noteId)}/file`, window.location.origin).href,
    httpHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    // The file streams in once; a page that is further on is fetched ahead of its turn.
    rangeChunkSize: 256 * 1024,
    disableAutoFetch: true,
    cMapUrl: '/pdfjs/cmaps/', standardFontDataUrl: '/pdfjs/standard_fonts/', wasmUrl: '/pdfjs/wasm/', iccUrl: '/pdfjs/iccs/'
  });
  task.onProgress = ({ loaded, total }) => onProgress?.(total ? Math.min(99, Math.round(loaded / total * 100)) : 0);
  entry = { task, promise: task.promise };
  opened.set(key, entry);
  entry.promise.catch(() => opened.delete(key));
  for (const [old, { task: oldTask }] of opened) { if (opened.size <= KEEP) break; opened.delete(old); oldTask.destroy(); }
  return entry.promise;
}

export function noteError(error) {
  const status = error?.status;
  if (status === 401) return 'Your sign-in has ended. Sign in again to open notes.';
  if (status === 403) return 'Your membership does not include these notes.';
  if (status === 404) return 'These notes were not found.';
  if (error?.name === 'InvalidPDFException') return 'This file is damaged and cannot be opened.';
  return 'The notes could not be loaded. Check your internet and try again.';
}
