// View-only notes reader: pages are drawn as pictures on the screen, with zoom and page controls. No saving, printing or copying.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ChevronDown, ChevronUp, MoveHorizontal, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import { noteError, openNote } from '../services/pdfEngine';
import '../styles/noteReader.css';

const MIN = .5, MAX = 5, STEP = 1.25, MAX_PIXELS = 12e6, KEEP_AROUND = 3;
let leaving = 0; // a Back step waiting for the reader to be really gone
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export default function NoteReader({ noteId, title, onClose }) {
  const [pdf, setPdf] = useState(null), [ratio, setRatio] = useState(1.414);
  const [progress, setProgress] = useState(0), [error, setError] = useState(''), [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1), [typed, setTyped] = useState(null), [percent, setPercent] = useState(100), [turn, setTurn] = useState(0);
  const root = useRef(null), area = useRef(null), zoom = useRef(1), draw = useRef(() => {}), target = useRef(null), timer = useRef(0), close = useRef(onClose);
  close.current = onClose;

  // Open the document.
  useEffect(() => {
    let active = true;
    setError(''); setPdf(null); setProgress(0);
    openNote(noteId, value => active && setProgress(value)).then(async doc => {
      const view = (await doc.getPage(1)).getViewport({ scale: 1 });
      if (active) { setRatio(view.height / view.width); setPdf(doc); }
    }).catch(problem => active && setError(noteError(problem)));
    return () => { active = false; };
  }, [noteId, attempt]);

  // Draw the pages near the screen, the visible one first, and free the far ones.
  useEffect(() => {
    const box = area.current;
    if (!pdf || !box) return undefined;
    const sheets = [...box.querySelectorAll('.nr-page')], drawn = new Map();
    let stopped = false, working = null, frame = 0;
    const at = line => { // the page under this line of the document
      let low = 0, high = sheets.length - 1;
      while (low < high) { const half = (low + high + 1) >> 1; if (sheets[half].offsetTop <= line) low = half; else high = half - 1; }
      return low;
    };
    const seen = () => [at(box.scrollTop), at(box.scrollTop + box.clientHeight)];
    const wanted = () => { // what is on the screen, then the next ones, then the one before
      const [first, last] = seen(), list = [];
      for (let index = first; index <= last + 2; index++) list.push(index);
      return [...list, first - 1].filter(index => sheets[index]);
    };
    const current = () => {
      if (target.current && Math.abs(target.current.top - box.scrollTop) < 2) return target.current.index;
      target.current = null;
      if (box.scrollTop < 4) return 0;
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) return sheets.length - 1;
      return at(box.scrollTop + box.clientHeight * .3);
    };
    const sizeOf = sheet => Math.round(sheet.clientWidth * Math.min(window.devicePixelRatio || 1, 2.5));
    async function work() {
      if (working || stopped) return;
      const index = wanted().find(item => drawn.get(item) !== sizeOf(sheets[item]));
      if (index === undefined) return;
      const sheet = sheets[index], size = sizeOf(sheet);
      working = { index, size };
      try {
        const source = await pdf.getPage(index + 1);
        if (stopped) return;
        const rotation = (source.rotate + turn) % 360, plain = source.getViewport({ scale: 1, rotation });
        sheet.style.aspectRatio = `${plain.width} / ${plain.height}`;
        const scale = Math.min(size / plain.width, Math.sqrt(MAX_PIXELS / (plain.width * plain.height)));
        const viewport = source.getViewport({ scale, rotation }), canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width); canvas.height = Math.floor(viewport.height);
        working.task = source.render({ canvas, canvasContext: canvas.getContext('2d', { alpha: false }), viewport });
        await working.task.promise;
        if (stopped) return;
        sheet.querySelector('canvas')?.remove();
        sheet.append(canvas); sheet.classList.add('is-ready');
        drawn.set(index, size);
      } catch (problem) {
        if (problem?.name !== 'RenderingCancelledException') drawn.set(index, size); // do not try a broken page for ever
      } finally {
        working = null;
        if (!stopped) work();
      }
    }
    draw.current = () => {
      const [first, last] = seen();
      setPage(current() + 1);
      for (const index of drawn.keys()) if (index < first - KEEP_AROUND || index > last + KEEP_AROUND) {
        const canvas = sheets[index].querySelector('canvas');
        if (canvas) { canvas.width = canvas.height = 0; canvas.remove(); }
        sheets[index].classList.remove('is-ready'); drawn.delete(index);
      }
      if (working?.task && (!wanted().includes(working.index) || working.size !== sizeOf(sheets[working.index]))) working.task.cancel();
      work();
    };
    const scrolled = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => draw.current()); };
    box.addEventListener('scroll', scrolled, { passive: true });
    const resized = new ResizeObserver(scrolled);
    resized.observe(box);
    draw.current();
    return () => {
      stopped = true; working?.task?.cancel(); cancelAnimationFrame(frame); resized.disconnect();
      box.removeEventListener('scroll', scrolled); draw.current = () => {};
      sheets.forEach(sheet => { sheet.querySelector('canvas')?.remove(); sheet.classList.remove('is-ready'); });
    };
  }, [pdf, turn]);

  // Zoom around a point of the screen, so what the student looks at stays in place. Sharp redraw follows a moment later.
  const zoomTo = useCallback((value, x, y) => {
    const box = area.current, next = clamp(value, MIN, MAX);
    if (!box) return;
    const edge = box.getBoundingClientRect(), px = (x ?? edge.left + edge.width / 2), py = (y ?? edge.top + edge.height / 2);
    const sheets = [...box.querySelectorAll('.nr-page')];
    const sheet = sheets.find(item => item.getBoundingClientRect().bottom >= py) || sheets.at(-1), before = sheet?.getBoundingClientRect();
    zoom.current = next;
    box.style.setProperty('--zoom', next);
    if (before) {
      const after = sheet.getBoundingClientRect();
      box.scrollLeft += after.left + (px - before.left) / before.width * after.width - px;
      box.scrollTop += after.top + (py - before.top) / before.height * after.height - py;
    }
    setPercent(Math.round(next * 100));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => draw.current(), 160);
  }, []);
  const goTo = useCallback(number => {
    const sheet = area.current?.querySelectorAll('.nr-page')[number - 1];
    if (!sheet) return;
    area.current.scrollTo({ top: sheet.offsetTop - 8, behavior: 'instant' });
    target.current = { index: number - 1, top: area.current.scrollTop };
    setPage(number);
    draw.current();
  }, []);

  // Two fingers, double tap, Ctrl + wheel.
  useEffect(() => {
    const box = area.current;
    if (!box) return undefined;
    let pinch = null, tap = null;
    const spread = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const start = event => { if (event.touches.length === 2) { pinch = { from: spread(event.touches), zoom: zoom.current }; tap = null; } };
    const move = event => {
      if (!pinch || event.touches.length !== 2) return;
      event.preventDefault();
      const [a, b] = event.touches;
      zoomTo(pinch.zoom * spread(event.touches) / pinch.from, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    };
    const end = event => {
      if (pinch) { if (event.touches.length < 2) pinch = null; return; }
      const touch = event.changedTouches[0], now = Date.now();
      if (tap && now - tap.at < 300 && Math.hypot(touch.clientX - tap.x, touch.clientY - tap.y) < 30) {
        event.preventDefault(); tap = null;
        zoomTo(zoom.current > 1.2 ? 1 : 2.2, touch.clientX, touch.clientY);
      } else tap = { at: now, x: touch.clientX, y: touch.clientY };
    };
    const wheel = event => { if (event.ctrlKey || event.metaKey) { event.preventDefault(); zoomTo(zoom.current * Math.exp(-clamp(event.deltaY, -60, 60) / 200), event.clientX, event.clientY); } };
    box.addEventListener('touchstart', start, { passive: true });
    box.addEventListener('touchmove', move, { passive: false });
    box.addEventListener('touchend', end, { passive: false });
    box.addEventListener('wheel', wheel, { passive: false });
    return () => { box.removeEventListener('touchstart', start); box.removeEventListener('touchmove', move); box.removeEventListener('touchend', end); box.removeEventListener('wheel', wheel); };
  }, [pdf, zoomTo]);

  // Keyboard, the phone's Back button, and no saving or printing while the reader is open.
  useEffect(() => {
    const before = document.activeElement, overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.classList.add('nr-open');
    root.current?.focus();
    const key = event => {
      const command = event.ctrlKey || event.metaKey;
      if (command && ['s', 'p', 'c', 'a'].includes(event.key.toLowerCase())) { event.preventDefault(); event.stopPropagation(); }
      else if (event.key === 'Escape') { event.stopPropagation(); window.history.back(); }
      else if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomTo(zoom.current * STEP); }
      else if (event.key === '-') { event.preventDefault(); zoomTo(zoom.current / STEP); }
      else if (command && event.key === '0') { event.preventDefault(); zoomTo(1); }
    };
    let backUsed = false;
    const back = () => { backUsed = true; close.current(); };
    clearTimeout(leaving);
    if (!window.history.state?.noteReader) window.history.pushState({ ...window.history.state, noteReader: true }, '', window.location.href);
    window.addEventListener('popstate', back);
    document.addEventListener('keydown', key, true);
    return () => {
      document.body.style.overflow = overflow;
      document.documentElement.classList.remove('nr-open');
      window.removeEventListener('popstate', back);
      document.removeEventListener('keydown', key, true);
      clearTimeout(timer.current);
      if (!backUsed) leaving = setTimeout(() => { if (window.history.state?.noteReader) window.history.back(); }, 0);
      before?.focus?.({ preventScroll: true });
    };
  }, [zoomTo]);

  const stop = event => event.preventDefault(), total = pdf?.numPages || 0;
  const submit = event => { event.preventDefault(); const number = parseInt(typed, 10); if (number) goTo(clamp(number, 1, total)); setTyped(null); document.activeElement?.blur(); };
  return createPortal(<div ref={root} className="nr" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} onContextMenu={stop} onDragStart={stop} onCopy={stop}>
    <header className="nr-top">
      <button type="button" aria-label="Close notes" data-sound="close" onClick={() => window.history.back()}><ArrowLeft size={21} /></button>
      <strong>{title}</strong>
      <button type="button" aria-label="Turn pages" title="Turn" disabled={!pdf} onClick={() => setTurn(value => (value + 90) % 360)}><RotateCw size={19} /></button>
    </header>
    <div ref={area} className="nr-area" tabIndex={0} aria-label="Pages">
      {error ? <div className="nr-note" role="alert"><p>{error}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></div>
        : !pdf ? <div className="nr-wait" role="status"><div className="nr-page" style={{ aspectRatio: '1 / 1.414' }} /><span>Opening notes{progress ? ` ${progress}%` : '…'}</span></div>
          : <div className="nr-pages">{Array.from({ length: total }, (_, index) =>
            <div key={`${index}-${turn}`} className="nr-page" role="img" aria-label={`Page ${index + 1} of ${total}`} style={{ aspectRatio: turn % 180 ? `${ratio} / 1` : `1 / ${ratio}` }} />)}</div>}
    </div>
    {pdf && <nav className="nr-bar" aria-label="Notes controls">
      <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => goTo(page - 1)}><ChevronUp size={20} /></button>
      <form onSubmit={submit}><input inputMode="numeric" aria-label={`Page number, of ${total}`} value={typed ?? page} onFocus={event => { setTyped(String(page)); event.target.select(); }} onChange={event => setTyped(event.target.value.replace(/\D/g, ''))} onBlur={submit} /><span>/ {total}</span></form>
      <button type="button" aria-label="Next page" disabled={page >= total} onClick={() => goTo(page + 1)}><ChevronDown size={20} /></button>
      <i />
      <button type="button" aria-label="Zoom out" disabled={percent <= MIN * 100} onClick={() => zoomTo(zoom.current / STEP)}><ZoomOut size={20} /></button>
      <output aria-live="polite">{percent}%</output>
      <button type="button" aria-label="Zoom in" disabled={percent >= MAX * 100} onClick={() => zoomTo(zoom.current * STEP)}><ZoomIn size={20} /></button>
      <button type="button" aria-label="Fit page width" title="Fit width" onClick={() => zoomTo(1)}><MoveHorizontal size={20} /></button>
    </nav>}
  </div>, document.body);
}
