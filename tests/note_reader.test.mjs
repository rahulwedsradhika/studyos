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

test('PDF links on this site are closed before the picture rule, and the reader files exist', () => {
  const { redirects } = JSON.parse(read('vercel.json')), rule = new RegExp('^' + redirects[0].source + '$');
  assert.match('/upload/1_Su Su 1.pdf', rule);
  assert.match('/upload/folder/a.PDF', rule);
  assert.doesNotMatch('/upload/banner.jpg', rule);
  for (const name of ['cmaps', 'standard_fonts', 'wasm']) assert.ok(existsSync(new URL('../public/pdfjs/' + name, import.meta.url)), name);
});
