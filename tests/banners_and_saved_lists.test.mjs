import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { resolveAssetUrl } from '../src/services/apiBase.js';
import { clearSaved, readSaved, writeSaved } from '../src/services/savedData.js';

test('a subject banner keeps its own address, so the course banner never replaces it', () => {
  assert.equal(resolveAssetUrl('/assets/curriculum/subject-1.png'), '/assets/curriculum/subject-1.png');
  assert.match(resolveAssetUrl('/assets/upload/a.png'), /^https:.*\/upload\/a\.png$/);
  assert.match(resolveAssetUrl('upload/a.png'), /^https:.*\/upload\/a\.png$/);
});

test('every listed banner copy exists and is small', () => {
  const shapes = JSON.parse(fs.readFileSync('src/data/bannerShapes.json', 'utf8'));
  assert.ok(Object.keys(shapes).length > 400);
  for (const key in shapes) assert.ok(fs.statSync(`public/banners/${key}.webp`).size < 250_000, key);
});

test('saved lists belong to one sign-in and are removed at sign-out', () => {
  const box = { ayur_auth_token: 'student-one' };
  const hidden = (name, value) => Object.defineProperty(box, name, { value, enumerable: false });
  hidden('getItem', key => box[key] ?? null); hidden('setItem', (key, value) => { box[key] = String(value); }); hidden('removeItem', key => { delete box[key]; });
  Object.defineProperty(globalThis, 'localStorage', { value: box, configurable: true });
  writeSaved('/api/student/myChapters/subject/1', { body: 'x' });
  assert.deepEqual(readSaved('/api/student/myChapters/subject/1'), { body: 'x' });
  box.ayur_auth_token = 'student-two';
  assert.equal(readSaved('/api/student/myChapters/subject/1'), null);
  clearSaved();
  assert.deepEqual(Object.keys(box), ['ayur_auth_token']);
});
