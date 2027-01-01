import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Eye } from 'lucide-react';

const loadReader = () => import('./NoteReader');
const NoteReader = lazy(loadReader);

/** Notes can only be read inside the app: there is no download. */
export default function NoteActions({ noteId, title = 'Lecture notes' }) {
  const [open, setOpen] = useState(false);
  // Fetch the reader while the student is still looking at the page, so it opens at once.
  useEffect(() => { const timer = setTimeout(() => loadReader().catch(() => {}), 1200); return () => clearTimeout(timer); }, []);
  if (!noteId) return null;
  return <div className="classroom-note-actions">
    <div><button type="button" className="editorial-btn editorial-btn-primary" data-sound="open" onPointerEnter={() => loadReader().catch(() => {})} onClick={() => setOpen(true)}><Eye size={16} aria-hidden="true" />View notes</button></div>
    {open && <Suspense fallback={null}><NoteReader noteId={noteId} title={title} onClose={() => setOpen(false)} /></Suspense>}
  </div>;
}
