import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const bundle = await build({ entryPoints: ['src/services/lectureHistory.js'], bundle: true, format: 'esm', write: false });
const { saveLectureHistory, withDeviceHistory } = await import('data:text/javascript,' + encodeURIComponent(bundle.outputFiles[0].text));

const store = new Map();
globalThis.localStorage = { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, String(value)), removeItem: key => store.delete(key) };
let calls = 0, reply = 200;
globalThis.window = { location: { hash: '', hostname: 'localhost', href: 'http://localhost/', origin: 'http://localhost' }, dispatchEvent() {},
  fetch: async () => { calls++; return new Response(JSON.stringify({ status: reply === 200 }), { status: reply }); } };
const lecture = { lectureId: 'l1', chapterId: 'c1', title: 'Sushruta Sutra 1', chapterTitle: 'Sushruta Sutra 1' };

test('a demo guest keeps the history on the device, without asking the server', async () => {
  store.clear(); store.set('ayur_auth_token', 'demo_abc.def'); calls = 0;
  await saveLectureHistory(lecture);
  assert.equal(calls, 0);
  assert.equal(withDeviceHistory([])[0].title, 'Sushruta Sutra 1');
});

test('a refused save never throws, and is cleared once the server accepts it', async () => {
  store.clear(); store.set('ayur_auth_token', 'student'); reply = 500;
  await saveLectureHistory(lecture);
  assert.equal(withDeviceHistory([]).length, 1);
  reply = 200;
  await saveLectureHistory(lecture);
  assert.equal(withDeviceHistory([]).length, 0);
});

test('each lecture is listed once, the latest first', async () => {
  store.clear(); store.set('ayur_auth_token', 'demo_abc.def');
  await saveLectureHistory(lecture);
  const old = { chapter_id: 'c1', lecture_id: 'l1', title: 'old', last_watched_at: '2026-01-01T00:00:00Z' }, other = { ...old, lecture_id: 'l2', title: 'other' };
  assert.deepEqual(withDeviceHistory([other, old]).map(item => item.title), ['Sushruta Sutra 1', 'other']);
});
