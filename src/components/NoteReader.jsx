// Notes reader, in the manner of the Google Drive viewer: pages one under the other, two fingers or double tap to zoom,
// Download and full screen (sideways on phones) in the top bar. No printing or copying.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Check, Download, Maximize, Minimize, X } from 'lucide-react';
import { canDownloadNotes, clearNoteDownload, downloadNote, useNoteDownload } from '../services/noteDownload';
import { noteError, openNote } from '../services/pdfEngine';
import { createPageView } from '../services/pageView';
import '../services/fullscreenRotate'; // turns phones sideways in full screen
import '../styles/noteReader.css';

let leaving = 0; // a Back step waiting for the reader to be really gone
const nativeFull = () => document.fullscreenElement || document.webkitFullscreenElement || null;
const isPhone = () => window.matchMedia('(pointer:coarse)').matches && Math.min(window.innerWidth, window.innerHeight) < 600;
const upright = () => window.innerHeight > window.innerWidth;

export default function NoteReader({ noteId, title, onClose }) {
  const [ready, setReady] = useState(false), [progress, setProgress] = useState(0), [error, setError] = useState(''), [attempt, setAttempt] = useState(0);
  const [full, setFull] = useState(false), [turned, setTurned] = useState(false), [peek, setPeek] = useState(false), [hint, setHint] = useState(false);
  const root = useRef(null), area = useRef(null), sheet = useRef(null), thumb = useRef(null), view = useRef(null), live = useRef({});
  live.current = { full, turned, onClose };
  const job = useNoteDownload(noteId), saving = job.phase === 'busy', save = () => downloadNote(noteId, title);

  // Open the document and hand it to the page view.
  useEffect(() => {
    let active = true, made = null;
    setError(''); setReady(false); setProgress(0);
    openNote(noteId, value => active && setProgress(value)).then(async pdf => {
      if (!active) return;
      made = await createPageView({
        area: area.current, sheet: sheet.current, thumb: thumb.current, pdf,
        // Where a finger is, counted from the corner of the page area, also when the reader is turned by 90 degrees.
        point: spot => { const x = live.current.turned ? spot.clientY : spot.clientX, y = live.current.turned ? window.innerWidth - spot.clientX : spot.clientY; return { x, y: y - area.current.parentElement.offsetTop }; },
        isFull: () => live.current.full,
        onTap: () => live.current.full && setPeek(value => !value),
        onReady: () => active && setReady(true)
      });
      if (active) view.current = made; else made.destroy();
    }).catch(problem => active && setError(noteError(problem)));
    return () => { active = false; view.current = null; made?.destroy(); };
  }, [noteId, attempt]);

  // Full screen. Where the browser cannot do it or cannot turn the screen (iPhone), the reader turns itself.
  const leaveFull = useCallback(() => { if (nativeFull()) (document.exitFullscreen || document.webkitExitFullscreen)?.call(document); setFull(false); }, []);
  const enterFull = async () => {
    setFull(true); setPeek(false);
    const element = root.current, ask = element.requestFullscreen || element.webkitRequestFullscreen;
    try { await ask?.call(element, { navigationUI: 'hide' }); } catch { /* the reader still fills the page */ }
  };
  useEffect(() => {
    if (!full) { setTurned(false); setHint(false); setPeek(false); return undefined; }
    const turn = () => setTurned(isPhone() && upright());
    const changed = () => { if (!nativeFull()) setFull(false); };
    const wait = setTimeout(turn, window.screen?.orientation?.lock && nativeFull() ? 700 : 60); // give the phone time to turn by itself
    const show = setTimeout(() => setHint(true), 800), hide = setTimeout(() => setHint(false), 3600);
    window.addEventListener('resize', turn);
    document.addEventListener('fullscreenchange', changed); document.addEventListener('webkitfullscreenchange', changed);
    return () => { [wait, show, hide].forEach(clearTimeout); window.removeEventListener('resize', turn); document.removeEventListener('fullscreenchange', changed); document.removeEventListener('webkitfullscreenchange', changed); };
  }, [full]);
  useEffect(() => { if (!peek) return undefined; setHint(false); const timer = setTimeout(() => setPeek(false), 3500); return () => clearTimeout(timer); }, [peek]);

  // Keyboard, the phone's Back button, and no saving or printing while the reader is open.
  useEffect(() => {
    const before = document.activeElement, overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.classList.add('nr-open');
    area.current?.focus({ preventScroll: true });
    const key = event => {
      const command = event.ctrlKey || event.metaKey;
      if (command && ['s', 'p', 'c', 'a'].includes(event.key.toLowerCase())) { event.preventDefault(); event.stopPropagation(); }
      else if (event.key === 'Escape') { event.stopPropagation(); if (live.current.full) leaveFull(); else window.history.back(); }
      else if (event.key === '+' || event.key === '=') { event.preventDefault(); view.current?.zoomBy(1.4); }
      else if (event.key === '-') { event.preventDefault(); view.current?.zoomBy(1 / 1.4); }
      else if (command && event.key === '0') { event.preventDefault(); view.current?.zoomBy(0); }
    };
    let backUsed = false;
    const mark = () => window.history.pushState({ ...window.history.state, noteReader: true }, '', window.location.href);
    const back = () => { if (live.current.full) { mark(); leaveFull(); } else { backUsed = true; live.current.onClose(); } }; // Back first leaves full screen
    clearTimeout(leaving);
    if (!window.history.state?.noteReader) mark();
    window.addEventListener('popstate', back);
    document.addEventListener('keydown', key, true);
    return () => {
      document.body.style.overflow = overflow;
      document.documentElement.classList.remove('nr-open');
      window.removeEventListener('popstate', back);
      document.removeEventListener('keydown', key, true);
      if (!backUsed) leaving = setTimeout(() => { if (window.history.state?.noteReader) window.history.back(); }, 0);
      before?.focus?.({ preventScroll: true });
    };
  }, [leaveFull]);

  const stop = event => event.preventDefault();
  return createPortal(<div ref={root} className={`nr${full ? ' is-full' : ''}${turned ? ' is-turned' : ''}${peek ? ' is-peek' : ''}`} role="dialog" aria-modal="true" aria-label={title} onContextMenu={stop} onDragStart={stop} onCopy={stop}>
    <header className="nr-top">
      <button type="button" aria-label="Close notes" data-sound="close" onClick={() => { if (full) leaveFull(); else window.history.back(); }}><ArrowLeft size={23} /></button>
      <strong>{title}</strong>
      {canDownloadNotes() && <button type="button" className="nr-save" aria-label={saving ? 'Downloading' : 'Download'} title="Download" aria-disabled={saving} style={{ '--done': `${job.progress}%` }} onClick={save}>{saving ? <b>{job.progress}%</b> : job.phase === 'done' ? <Check size={23} /> : <Download size={22} />}</button>}
      <button type="button" aria-label={full ? 'Leave full screen' : 'Full screen'} title={full ? 'Leave full screen' : 'Full screen'} onClick={full ? leaveFull : enterFull}>{full ? <Minimize size={22} /> : <Maximize size={22} />}</button>
    </header>
    <div className="nr-stage">
      <div ref={area} className="nr-area" tabIndex={0} aria-label="Pages"><div ref={sheet} className="nr-pages" /></div>
      <div ref={thumb} className="nr-thumb" aria-hidden="true"><span /></div>
      {error ? <div className="nr-note" role="alert"><p>{error}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></div>
        : <div className={`nr-wait${ready ? ' is-done' : ''}`} role="status" aria-hidden={ready}><div className="ld-book" aria-hidden="true"><i /><i /><i /><i /><i /></div><p>Opening notes</p><div className="nr-line"><b style={{ transform: `scaleX(${Math.max(.04, progress / 100)})` }} /></div></div>}
      {job.text && <div className="nr-say" role={job.phase === 'failed' ? 'alert' : 'status'}><p>{job.text}</p>
        {job.phase !== 'done' && <>{job.action !== 'Download' && <button type="button" onClick={save}>{job.action}</button>}<button type="button" className="nr-x" aria-label="Close message" onClick={() => clearNoteDownload(noteId)}><X size={18} /></button></>}</div>}
      {hint && <p className="nr-hint">Tap the page to show the top bar</p>}
    </div>
  </div>, document.body);
}
