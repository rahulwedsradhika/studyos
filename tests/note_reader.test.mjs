import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const reader = read('src/components/NoteReader.jsx'), view = read('src/services/pageView.js'), styles = read('src/styles/noteReader.css');

test('notes open in the reader: no new tab, no public file link; downloads use the same signed-in request', () => {
  const save = read('src/services/noteDownload.js'), code = read('src/components/NoteActions.jsx') + reader + view + read('src/services/pdfEngine.js') + save;
  for (const gone of ['download=1', 'window.open', '<iframe', '<embed', '/upload']) assert.ok(!code.includes(gone), gone);
  assert.ok(!save.includes('etch(')); // the file only ever comes through pdfEngine's studentFetch
  assert.match(code, /onContextMenu=\{stop\}/);
  assert.match(styles, /@media print\{html\.nr-open body\{display:none/);
});

test('the reader has no floating bar and no gaps; the top bar holds only Close, Download and Full screen', () => {
  assert.ok(!reader.includes('<nav') && !reader.includes('nr-bar') && !styles.includes('nr-bar'));
  const top = reader.slice(reader.indexOf('<header'), reader.indexOf('</header>'));
  assert.equal(top.match(/<button/g).length, 3);
  assert.match(top, /Full screen/);
  assert.match(styles, /\.nr\.is-full \.nr-top\{[^}]*visibility:hidden/);
  assert.doesNotMatch(styles.match(/\.nr-pages\{[^}]*\}/)[0], /gap|padding/);
});

test('pages are drawn in the background from one request', () => {
  const engine = read('src/services/pdfEngine.js');
  assert.match(engine, /rendererSrc = rendererUrl/);
  assert.match(engine, /getDocument\(\{ data,/);
  assert.ok(!view.includes('canvasContext')); // passing it would move the drawing back to the main thread
});

test('only pictures pass through /upload, never PDFs however the link is written; the reader files exist', () => {
  const config = JSON.parse(read('vercel.json')), rules = config.rewrites.filter(rule => rule.source.startsWith('/upload'));
  assert.equal(rules.length, 1);
  const rule = new RegExp('^' + rules[0].source.replace(':file', '') + '$');
  for (const name of ['a.jpg', 'a.JPG', 'a b.png', 'a.jpeg', 'a.jfif']) assert.match('/upload/' + name, rule);
  for (const name of ['a.pdf', 'a.PDF', 'a%2Epdf', 'a.%70df', 'a']) assert.doesNotMatch('/upload/' + name, rule);
  for (const name of ['cmaps', 'standard_fonts', 'wasm']) assert.ok(existsSync(new URL('../public/pdfjs/' + name, import.meta.url)), name);
});
