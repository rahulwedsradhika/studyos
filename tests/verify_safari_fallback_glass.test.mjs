import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readBunnyPlayerEvent, canOpenVideoInBrowser } from '../src/utils/embeddedVideoHealth.js';
import { getTrustedStandaloneBunnyUrl } from '../src/utils/appleVideoCompatibility.js';

const frame = {};
const origin = 'https://iframe.mediadelivery.net';
const frameEvent = (data, extra = {}) => ({ source: frame, origin, data, ...extra });
const valid = 'https://player.mediadelivery.net/play/330113/58d65542-883a-4fdb-971f-51bc7eea7581';

test('browser option is available for every user with a valid Bunny lecture URL', () => {
  const url = getTrustedStandaloneBunnyUrl(valid);
  assert.equal(url, valid);
  assert.equal(canOpenVideoInBrowser(url), true);
  assert.equal(canOpenVideoInBrowser(''), false);
  assert.equal(canOpenVideoInBrowser(undefined), false);
  assert.equal(canOpenVideoInBrowser(getTrustedStandaloneBunnyUrl('https://malicious.example/')), false);
});

test('Bunny player messages must originate from the exact iframe and provider', () => {
  const event = frameEvent(JSON.stringify({ context:'player.js', event:'ready', value:{} }));
  assert.equal(readBunnyPlayerEvent(event, frame, origin).event, 'ready');
  assert.equal(readBunnyPlayerEvent(frameEvent({ context:'player.js', event:'error', value:{ code: 1 } }), frame, origin).event, 'error');
  assert.equal(readBunnyPlayerEvent(frameEvent({ context:'other', event:'error' }), frame, origin), null);
  assert.equal(readBunnyPlayerEvent(frameEvent({ context:'player.js', event:'ready' }, { source: {} }), frame, origin), null);
  assert.equal(readBunnyPlayerEvent(frameEvent({ context:'player.js', event:'ready' }, { origin:'https://evil.example' }), frame, origin), null);
  assert.equal(readBunnyPlayerEvent(frameEvent('{not-json'), frame, origin), null);
});

test('reload and browser action are visible independently of error state and Safari', () => {
  const player = readFileSync(new URL('../src/components/VideoPlayer.jsx', import.meta.url), 'utf8');
  assert.ok(player.includes("const canOpenBrowser = canOpenVideoInBrowser(directPlayerUrl)"));
  assert.ok(player.includes('getTrustedStandaloneBunnyUrl'));
  assert.ok(player.includes('onClick={reloadPlayer}'));
  assert.ok(player.includes('{canOpenBrowser && ('));
  assert.ok(player.includes('Open Video in Browser'));
  assert.ok(player.includes('target="_blank" rel="noopener noreferrer"'));
  assert.ok(!player.includes("isSafariPlaybackClient"));
  assert.ok(!player.includes("shouldShowSafariRecovery"));
  assert.ok(player.includes('readBunnyPlayerEvent'));
});

test('glass materials preserve OS accessibility preferences', () => {
  const css = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8');
  assert.ok(css.includes('APPLE-STYLE MATERIALS — STUDENT SHELL V3.1'));
  assert.ok(css.includes('prefers-reduced-transparency: reduce'));
  assert.ok(css.includes('prefers-reduced-motion: reduce'));
  assert.ok(css.includes('prefers-contrast: more'));
  assert.ok(css.includes('env(safe-area-inset-bottom'));
  assert.ok(css.includes('min-height: 54px'));
});
