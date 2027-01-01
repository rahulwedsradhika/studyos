import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');

test('notes are view only: no download, no new tab, no file link', () => {
  const code = read('src/components/NoteActions.jsx') + read('src/components/NoteReader.jsx') + read('src/services/pdfEngine.js');
  for (const gone of ['download=1', 'createObjectURL', 'window.open', '.download', '<iframe', '<embed']) assert.ok(!code.includes(gone), gone);
  assert.match(code, /onContextMenu=\{stop\}/);
  assert.match(read('src/styles/noteReader.css'), /@media print\{html\.nr-open body\{display:none/);
});

test('only pictures pass through /upload, never PDFs however the link is written; the reader files exist', () => {
  const config = JSON.parse(read('vercel.json')), rules = config.rewrites.filter(rule => rule.source.startsWith('/upload'));
  assert.equal(rules.length, 1);
  const rule = new RegExp('^' + rules[0].source.replace(':file', '') + '$');
  for (const name of ['a.jpg', 'a.JPG', 'a b.png', 'a.jpeg', 'a.jfif']) assert.match('/upload/' + name, rule);
  for (const name of ['a.pdf', 'a.PDF', 'a%2Epdf', 'a.%70df', 'a']) assert.doesNotMatch('/upload/' + name, rule);
  for (const name of ['cmaps', 'standard_fonts', 'wasm']) assert.ok(existsSync(new URL('../public/pdfjs/' + name, import.meta.url)), name);
});
