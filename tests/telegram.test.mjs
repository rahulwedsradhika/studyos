import test from 'node:test';
import assert from 'node:assert/strict';
import { atLeast, linkMessage, readLaunch } from '../src/services/telegram.js';

test('Telegram data behind the # is separated from the page name', () => {
  assert.deepEqual(readLaunch('#tgWebAppData=user%3D%257B%257D%26hash%3Dab&tgWebAppVersion=8.0&tgWebAppPlatform=android'),
    { page: '', params: { tgWebAppData: 'user=%7B%7D&hash=ab', tgWebAppVersion: '8.0', tgWebAppPlatform: 'android' } });
  assert.deepEqual(readLaunch('#/tests?tgWebAppVersion=7.0'), { page: '/tests', params: { tgWebAppVersion: '7.0' } });
  assert.deepEqual(readLaunch('#/login?plan=a%20b&tgWebAppVersion=7.0'), { page: '/login?plan=a%20b', params: { tgWebAppVersion: '7.0' } });
});

test('a normal visit is left alone', () => {
  for (const hash of ['', '#', '#/app', '#/login?plan=5', '#section', '#/reset-password?token=abc']) assert.equal(readLaunch(hash), null, hash);
});

test('versions are compared as numbers', () => {
  assert.equal(atLeast('7.10', '7.7'), true);
  assert.equal(atLeast('7.2', '7.10'), false);
  assert.equal(atLeast('8.0', '7.10'), true);
  assert.equal(atLeast(undefined, '6.1'), false);
});

test('only links to other sites are handed to Telegram', () => {
  const here = 'https://ayurstudy.vercel.app/#/app';
  assert.equal(linkMessage('https://ayurstudy.vercel.app/#/tests', here), null);
  assert.equal(linkMessage('tel:+910000000000', here), null);
  assert.deepEqual(linkMessage('https://example.com/a?b=1', here), ['web_app_open_link', { url: 'https://example.com/a?b=1' }]);
  assert.deepEqual(linkMessage('https://t.me/channel?start=1', here), ['web_app_open_tg_link', { path_full: '/channel?start=1' }]);
  assert.deepEqual(linkMessage('https://t.me.evil.com/x', here), ['web_app_open_link', { url: 'https://t.me.evil.com/x' }]);
});
