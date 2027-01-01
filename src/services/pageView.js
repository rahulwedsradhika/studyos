// The scrolling, zooming page view of the notes reader. Works straight on the page, outside React, so moving stays smooth:
// - every page gets a light preview, so fast scrolling never shows empty pages;
// - pages near the screen are drawn in full, ahead of the reader;
// - zooming only stretches the picture, then the part on the screen is drawn again, sharp.
const MAX = 6, DETAIL_FROM = 1.12, AHEAD = 5, BEHIND = 2, KEEP = 7, AT_ONCE = 2, PREVIEWS = 250, PREVIEW_WIDTH = 220;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const free = canvas => { if (canvas) { canvas.width = canvas.height = 0; canvas.remove(); } };

export async function createPageView({ area, sheet, thumb, pdf, point, isFull, onTap, onReady }) {
  const count = pdf.numPages, shape = page => { const view = page.getViewport({ scale: 1 }); return view.height / view.width; };
  const ratios = Array(count).fill(shape(await pdf.getPage(1)));
  // All page shapes, so nothing jumps later. A long document does not wait for its last pages.
  const shapes = Promise.all(ratios.map(async (_, index) => { ratios[index] = shape(await pdf.getPage(index + 1)); })).catch(() => {});
  await Promise.race([shapes, new Promise(done => setTimeout(done, 350))]);

  const pages = ratios.map((_, index) => {
    const element = document.createElement('div');
    element.className = 'nr-page'; element.setAttribute('role', 'img'); element.setAttribute('aria-label', `Page ${index + 1} of ${count}`);
    sheet.append(element);
    return { element, base: null, baseWidth: 0, low: null, detail: null, region: null };
  });
  const tops = new Float64Array(count + 1), running = new Map(), failed = new Set();
  let W = 0, H = 0, baseW = 0, zoom = 1, left0 = 0, top0 = 0, stopped = false, frame = 0, settled = true, ready = false;
  let settleTimer = 0, thumbTimer = 0, tapTimer = 0, moving = null, pinch = null;

  // ---- layout
  const place = () => {
    left0 = Math.max(0, (W - baseW * zoom) / 2); top0 = Math.max(0, (H - tops[count] * zoom) / 2);
    sheet.style.width = `${baseW * zoom}px`; sheet.style.marginLeft = `${left0}px`; sheet.style.marginTop = `${top0}px`;
  };
  const measure = () => {
    W = area.clientWidth; H = area.clientHeight;
    baseW = isFull() || W < 900 ? W : Math.min(W, 1000);
    for (let index = 0; index < count; index++) { tops[index + 1] = tops[index] + baseW * ratios[index]; pages[index].element.style.aspectRatio = `1 / ${ratios[index]}`; }
  };
  const at = line => { // the page under this line (in unzoomed points)
    let low = 0, high = count - 1;
    while (low < high) { const half = (low + high + 1) >> 1; if (tops[half] <= line) low = half; else high = half - 1; }
    return low;
  };
  const seen = () => { const top = (area.scrollTop - top0) / zoom; return [at(top), at(top + H / zoom - 1)]; };
  const relayout = () => {
    if (stopped || !area.clientWidth) return;
    finish();
    const line = (area.scrollTop - top0) / zoom, index = at(line), part = baseW ? (line - tops[index]) / (baseW * ratios[index] || 1) : 0, width = W;
    measure();
    if (width !== W) { zoom = 1; failed.clear(); }
    place();
    area.scrollTop = Math.max(0, tops[index] + part * baseW * ratios[index]) * zoom + top0 * (part > 0 ? 1 : 0);
    update();
  };

  // ---- drawing
  const density = () => Math.min(window.devicePixelRatio || 1, baseW > 700 ? 2 : 2.5);
  async function paint(job, page, viewport, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width)); canvas.height = Math.max(1, Math.round(height));
    job.task = page.render({ canvas, viewport });
    if (job.cancelled) job.task.cancel();
    try { await job.task.promise; } catch (problem) { free(canvas); throw problem; }
    return canvas;
  }
  const visibleRegion = index => { // the part of this page on the screen, 0..1
    const w = baseW * zoom, h = w * ratios[index], x = area.scrollLeft - left0, y = area.scrollTop - top0 - tops[index] * zoom;
    return [clamp(x / w, 0, 1), clamp(y / h, 0, 1), clamp((x + W) / w, 0, 1), clamp((y + H) / h, 0, 1)];
  };
  const covered = (page, [x1, y1, x2, y2]) => { const r = page.region; return r && r.zoom === zoom && r.x1 <= x1 + .002 && r.y1 <= y1 + .002 && r.x2 >= x2 - .002 && r.y2 >= y2 - .002; };
  const draws = {
    async base(job, index) {
      const source = await pdf.getPage(index + 1), plain = source.getViewport({ scale: 1 }), width = Math.round(baseW * density()), page = pages[index];
      const viewport = source.getViewport({ scale: width / plain.width }), canvas = await paint(job, source, viewport, width, viewport.height);
      free(page.base); page.base = canvas; page.baseWidth = width; canvas.className = 'nr-base';
      page.element.append(canvas); if (page.detail) page.element.append(page.detail);
    },
    async low(job, index) {
      const source = await pdf.getPage(index + 1), plain = source.getViewport({ scale: 1 }), viewport = source.getViewport({ scale: PREVIEW_WIDTH / plain.width });
      const canvas = await paint(job, source, viewport, PREVIEW_WIDTH, viewport.height), [first, last] = seen();
      pages[index].low = canvas; pages[index].element.prepend(canvas);
      if (index < first - KEEP || index > last + KEEP) source.cleanup();
    },
    async detail(job, index) {
      const source = await pdf.getPage(index + 1), page = pages[index], region = visibleRegion(index), made = zoom;
      const w = baseW * zoom, h = w * ratios[index], spare = .2;
      const x1 = Math.max(0, region[0] - spare * W / w), y1 = Math.max(0, region[1] - spare * H / h), x2 = Math.min(1, region[2] + spare * W / w), y2 = Math.min(1, region[3] + spare * H / h);
      const sharp = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(9e6 / ((x2 - x1) * w * (y2 - y1) * h)));
      const scale = w * sharp / source.getViewport({ scale: 1 }).width;
      const canvas = await paint(job, source, source.getViewport({ scale, offsetX: -x1 * w * sharp, offsetY: -y1 * h * sharp }), (x2 - x1) * w * sharp, (y2 - y1) * h * sharp);
      free(page.detail); page.detail = canvas; page.region = { zoom: made, x1, y1, x2, y2 }; canvas.className = 'nr-detail';
      Object.assign(canvas.style, { left: `${x1 * 100}%`, top: `${y1 * 100}%`, width: `${(x2 - x1) * 100}%`, height: `${(y2 - y1) * 100}%` });
      page.element.append(canvas);
    }
  };
  const needsBase = index => pages[index] && Math.abs(pages[index].baseWidth - Math.round(baseW * density())) > 1;
  function next() {
    const [first, last] = seen(), open = (kind, index) => !running.has(kind + index) && !failed.has(kind + index);
    for (let index = first; index <= last; index++) if (needsBase(index) && open('base', index)) return ['base', index];
    if (settled && zoom > DETAIL_FROM) for (let index = first; index <= last; index++) if (!covered(pages[index], visibleRegion(index)) && open('detail', index)) return ['detail', index];
    for (let step = 1; step <= AHEAD; step++) for (const index of step <= BEHIND ? [last + step, first - step] : [last + step]) if (needsBase(index) && open('base', index)) return ['base', index];
    if (!running.size && ready) for (let step = 0; step < Math.min(count, PREVIEWS); step++) { const index = (first + step) % count; if (!pages[index].low && open('low', index)) return ['low', index]; }
    return null;
  }
  function pump() {
    while (!stopped && !moving && !pinch && running.size < AT_ONCE) {
      const job = next();
      if (!job) return;
      const [kind, index] = job, key = kind + index, state = { kind, index, task: null, cancelled: false };
      running.set(key, state);
      draws[kind](state, index).then(() => { if (!ready && kind === 'base') { ready = true; onReady(); } }, problem => {
        if (!state.cancelled && problem?.name !== 'RenderingCancelledException') { failed.add(key); if (!ready) { ready = true; onReady(); } }
      }).finally(() => { running.delete(key); if (!stopped) pump(); });
    }
  }
  function tidy() {
    const [first, last] = seen();
    for (const job of running.values()) if (job.kind === 'detail' ? job.index < first || job.index > last : job.kind === 'base' && (job.index < first - BEHIND - 1 || job.index > last + AHEAD + 1)) { job.cancelled = true; job.task?.cancel(); }
    pages.forEach((page, index) => {
      if (page.detail && (zoom <= DETAIL_FROM || index < first - 1 || index > last + 1)) { free(page.detail); page.detail = page.region = null; }
      if (page.base && (index < first - KEEP || index > last + KEEP)) { free(page.base); page.base = null; page.baseWidth = 0; if (!running.has('low' + index)) pdf.getPage(index + 1).then(source => source.cleanup()).catch(() => {}); }
    });
  }
  function update() {
    if (stopped) return;
    const top = area.scrollTop, most = area.scrollHeight - H, done = most > 0 ? top / most : 0, [first, last] = seen();
    const now = done > .999 ? count : at((top - top0 + H * .4) / zoom) + 1;
    thumb.firstChild.textContent = `${clamp(now, first + 1, last + 1)} / ${count}`;
    thumb.style.transform = `translateY(${12 + done * Math.max(0, H - 68)}px)`;
    tidy(); pump();
  }
  const scrolled = () => {
    settled = false; clearTimeout(settleTimer); settleTimer = setTimeout(() => { settled = true; pump(); }, 130);
    if (area.scrollHeight > H + 20 && count > 1) { thumb.classList.add('is-on'); clearTimeout(thumbTimer); thumbTimer = setTimeout(() => thumb.classList.remove('is-on'), 1400); }
    cancelAnimationFrame(frame); frame = requestAnimationFrame(update);
  };

  // ---- zoom
  const under = spot => ({ x: (area.scrollLeft + spot.x - left0) / zoom, y: (area.scrollTop + spot.y - top0) / zoom });
  const goal = (to, held, spot) => ({ // scroll position that keeps the held point under the finger
    zoom: to, left: clamp(held.x * to + Math.max(0, (W - baseW * to) / 2) - spot.x, 0, Math.max(0, baseW * to - W)), top: clamp(held.y * to + Math.max(0, (H - tops[count] * to) / 2) - spot.y, 0, Math.max(0, tops[count] * to - H))
  });
  const commit = end => {
    zoom = end.zoom; sheet.style.transition = sheet.style.transform = '';
    place(); area.scrollLeft = end.left; area.scrollTop = end.top; scrolled();
  };
  function finish() { if (moving) { clearTimeout(moving.timer); const { end } = moving; moving = null; area.classList.remove('is-held'); commit(end); } }
  function glide(end) { // move to the new zoom on the graphics chip, then make it real
    const x = Math.max(0, (W - baseW * end.zoom) / 2) - end.left - left0 + area.scrollLeft, y = Math.max(0, (H - tops[count] * end.zoom) / 2) - end.top - top0 + area.scrollTop;
    area.classList.add('is-held');
    sheet.style.transition = 'transform .2s cubic-bezier(.2,.7,.3,1)';
    sheet.style.transform = `translate(${x}px,${y}px) scale(${end.zoom / zoom})`;
    moving = { end, timer: setTimeout(finish, 210) };
  }
  const zoomAt = (to, spot = { x: W / 2, y: H / 2 }) => { finish(); glide(goal(clamp(to, 1, MAX), under(spot), spot)); };

  // ---- fingers, mouse and keys
  const middle = ([a, b]) => { const p = point(a), q = point(b); return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, gap: Math.hypot(p.x - q.x, p.y - q.y) || 1 }; };
  let touch = null, tapped = null, lastTouch = 0;
  const start = event => {
    lastTouch = Date.now();
    if (event.touches.length === 2) {
      event.preventDefault(); finish(); clearTimeout(tapTimer); touch = tapped = null;
      const spot = middle(event.touches);
      pinch = { held: under(spot), gap: spot.gap, spot, zoom };
      area.classList.add('is-held'); // the page stops scrolling by itself while two fingers hold it
    } else if (event.touches.length === 1) { const spot = point(event.touches[0]); touch = { ...spot, at: Date.now(), top: area.scrollTop }; }
  };
  const move = event => {
    if (!pinch || event.touches.length < 2) return;
    if (event.cancelable) event.preventDefault();
    const spot = middle(event.touches), to = clamp(zoom * spot.gap / pinch.gap, .75, MAX * 1.15);
    Object.assign(pinch, { spot, zoom: to });
    sheet.style.transform = `translate(${area.scrollLeft + spot.x - left0 - pinch.held.x * to}px,${area.scrollTop + spot.y - top0 - pinch.held.y * to}px) scale(${to / zoom})`;
  };
  const end = event => {
    lastTouch = Date.now();
    if (pinch) {
      if (event.touches.length > 1) return;
      const { held, spot, zoom: to } = pinch;
      pinch = null; glide(goal(clamp(to, 1, MAX), held, spot));
      return;
    }
    if (!touch || event.touches.length || event.type === 'touchcancel') { touch = null; return; }
    const spot = point(event.changedTouches[0]), quick = Date.now() - touch.at < 300 && Math.hypot(spot.x - touch.x, spot.y - touch.y) < 12 && Math.abs(area.scrollTop - touch.top) < 3;
    touch = null;
    if (!quick) { tapped = null; return; }
    if (tapped && Date.now() - tapped.at < 300 && Math.hypot(spot.x - tapped.x, spot.y - tapped.y) < 40) {
      event.preventDefault(); clearTimeout(tapTimer); tapped = null;
      zoomAt(zoom > 1.1 ? 1 : 2.5, spot);
    } else { tapped = { ...spot, at: Date.now() }; clearTimeout(tapTimer); tapTimer = setTimeout(onTap, 290); }
  };
  const byMouse = () => Date.now() - lastTouch > 900;
  const click = event => { if (byMouse() && event.detail === 1) { clearTimeout(tapTimer); tapTimer = setTimeout(onTap, 260); } };
  const double = event => { if (byMouse()) { clearTimeout(tapTimer); zoomAt(zoom > 1.1 ? 1 : 2, point(event)); } };
  const wheel = event => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault(); finish();
    const spot = point(event);
    commit(goal(clamp(zoom * Math.exp(-clamp(event.deltaY, -60, 60) / 180), 1, MAX), under(spot), spot));
  };
  const grab = event => { thumb.setPointerCapture(event.pointerId); drag(event); };
  const drag = event => { if (thumb.hasPointerCapture(event.pointerId)) { event.preventDefault(); area.scrollTop = clamp((point(event).y - 34) / Math.max(1, H - 68), 0, 1) * (area.scrollHeight - H); } };
  const calm = event => event.preventDefault();
  const listeners = [[area, 'scroll', scrolled, { passive: true }], [area, 'touchstart', start, { passive: false }], [area, 'touchmove', move, { passive: false }], [area, 'touchend', end, { passive: false }], [area, 'touchcancel', end], [area, 'click', click], [area, 'dblclick', double], [area, 'wheel', wheel, { passive: false }], [area, 'gesturestart', calm, { passive: false }], [thumb, 'pointerdown', grab], [thumb, 'pointermove', drag]];
  listeners.forEach(([target, name, run, options]) => target.addEventListener(name, run, options));

  measure(); place(); update();
  const resized = new ResizeObserver(relayout);
  resized.observe(area);
  shapes.then(relayout);
  return {
    zoomBy: factor => zoomAt(factor ? zoom * factor : 1),
    destroy() {
      stopped = true; resized.disconnect(); cancelAnimationFrame(frame);
      [settleTimer, thumbTimer, tapTimer, moving?.timer].forEach(clearTimeout);
      listeners.forEach(([target, name, run, options]) => target.removeEventListener(name, run, options));
      running.forEach(job => { job.cancelled = true; job.task?.cancel(); });
      pages.forEach(page => { free(page.base); free(page.low); free(page.detail); });
      sheet.replaceChildren(); sheet.removeAttribute('style');
    }
  };
}
