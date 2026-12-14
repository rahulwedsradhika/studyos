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

test('video stays embedded; browser option is always available with a trusted lecture URL', () => {
  assert.ok(player.includes('referrerPolicy="no-referrer"'));
  assert.ok(player.includes('allowFullScreen'));
  assert.equal(player.includes('Open in Safari'), false);
  assert.ok(player.includes('getTrustedStandaloneBunnyUrl'));
  assert.ok(player.includes('canOpenVideoInBrowser'));
  assert.ok(player.includes('{canOpenBrowser && ('));
  assert.ok(player.includes('const canOpenBrowser = canOpenVideoInBrowser(directPlayerUrl)'));
  assert.ok(!player.includes('isSafariPlaybackClient'));
  assert.ok(player.includes('readBunnyPlayerEvent'));
  assert.ok(player.includes('target="_blank" rel="noopener noreferrer"'));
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
