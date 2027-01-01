import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Eye } from 'lucide-react';

const loadReader = () => import('./NoteReader');
const NoteReader = lazy(loadReader);
const warm = noteId => Promise.all([import('../services/pdfEngine'), loadReader()]).then(([engine]) => engine.openNote(noteId)).catch(() => {});

/** Notes can only be read inside the app: there is no download. */
export default function NoteActions({ noteId, title = 'Lecture notes' }) {
  const [open, setOpen] = useState(false), button = useRef(null);
  // When the button has been on the screen for a moment, get the notes ready, so they open at once. Not on a data saver.
  useEffect(() => {
    if (!noteId || !button.current || typeof IntersectionObserver === 'undefined') return undefined;
    const line = navigator.connection, saving = line?.saveData || /2g/.test(line?.effectiveType || '');
    let timer = 0;
    const watcher = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (entry.isIntersecting) timer = setTimeout(() => { watcher.disconnect(); if (saving) loadReader().catch(() => {}); else warm(noteId); }, 500);
    }, { threshold: .6 });
    watcher.observe(button.current);
    return () => { clearTimeout(timer); watcher.disconnect(); };
  }, [noteId]);
  if (!noteId) return null;
  return <div className="classroom-note-actions">
    <div><button ref={button} type="button" className="editorial-btn editorial-btn-primary" data-sound="open" onPointerDown={() => warm(noteId)} onClick={() => setOpen(true)}><Eye size={16} aria-hidden="true" />View notes</button></div>
    {open && <Suspense fallback={null}><NoteReader noteId={noteId} title={title} onClose={() => setOpen(false)} /></Suspense>}
  </div>;
}
