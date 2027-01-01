import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const player = readFileSync(new URL('../src/components/VideoPlayer.jsx', import.meta.url), 'utf8');
const page = readFileSync(new URL('../src/pages/LessonViewPage.jsx', import.meta.url), 'utf8');

test('Bunny player is present on first render, with no thumbnail or extra click gate', () => {
  assert.ok(player.includes("normalized.type === 'embed' && embeddedUrl"));
  assert.ok(player.includes('<iframe'));
  assert.ok(player.includes('loading="eager"'));
  assert.ok(player.includes('className="w-100 h-100 border-0 position-absolute top-0 start-0 active-lecture-iframe"'));
  assert.equal(player.includes('lecture-thumbnail-preview'), false);
  assert.equal(player.includes('video-thumbnail-stage'), false);
  assert.equal(player.includes('play-video-btn'), false);
  assert.equal(player.includes('hasStarted'), false);
});

test('video stays embedded, without buttons of our own under it', () => {
  assert.ok(player.includes('referrerPolicy="no-referrer"'));
  assert.ok(player.includes('allowFullScreen'));
  assert.equal(player.includes('Open in Safari'), false);
  for (const gone of ['lp-tool', 'Full screen', 'Reload video', 'Open Video in Browser', 'target="_blank"']) assert.equal(player.includes(gone), false, gone);
  assert.equal(page.includes('historyError'), false);
  assert.ok(!player.includes('isSafariPlaybackClient'));
  assert.ok(player.includes('readBunnyPlayerEvent'));
  assert.equal(player.includes('onClick={() => window.open'), false);
});

test('player supports a retry without leaving the classroom', () => {
  assert.ok(player.includes('setReloadCount(count => count + 1)'));
  assert.ok(player.includes("key={lessonId + '-' + embeddedUrl + '-' + reloadCount}"));
  assert.ok(page.includes('onNext={() => setActiveLessonIndex'));
  assert.ok(page.includes('onPrev={() => setActiveLessonIndex'));
  assert.equal(page.includes('posterImg={activeLesson.'),false);
  assert.equal(page.includes('thumbnailUrl={activeLesson.'),false);
});

test('fallback video includes inline playback and browser controls', () => {
  assert.ok(player.includes('<video'));
  assert.ok(player.includes('controls'));
  assert.ok(player.includes('playsInline'));
  assert.ok(player.includes('preload="metadata"'));
});

test('recordings that moved from Vimeo play from Bunny, and a lecture without a video says so', () => {
  const moved = JSON.parse(readFileSync(new URL('../src/data/movedVideos.json', import.meta.url), 'utf8'));
  for (const id of Object.values(moved)) assert.match(id, /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
  assert.equal(new Set(Object.values(moved)).size, Object.keys(moved).length);
  assert.ok(page.includes('movedVideos[v._id || v.id]'));
  assert.ok(page.includes('Video not available'));
  assert.ok(player.includes('referrerPolicy="no-referrer"'));
});
