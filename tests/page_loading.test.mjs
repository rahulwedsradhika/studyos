import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadPageFile, isPageFileError, mayAutoReload } from '../src/services/pageLoading.js';
import { readSession, saveSession, clearSession } from '../src/services/sessionSnapshot.js';
import { createPortalStyleLoader, portalStyles } from '../src/services/portalStyles.js';

const storage = () => { const map = new Map(); return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k) }; };
const quick = { firstMs: 30, retryMs: 30, pauseMs: 1 };

test('a stalled page file ends in an error the reload screen recognises, and a second try can succeed', async () => {
  await assert.rejects(loadPageFile(() => new Promise(() => {}), quick), error => isPageFileError(error));
  let tries = 0;
  assert.equal(await loadPageFile(async () => { if (++tries === 1) throw new Error('Failed to fetch dynamically imported module'); return 'page'; }, quick), 'page');
  assert.equal(tries, 2);
  assert.equal(isPageFileError(new Error('x is not a function')), false);
});

test('automatic reload happens at most once a minute', () => {
  const s = storage();
  assert.equal(mayAutoReload(s, 1000000), true);
  assert.equal(mayAutoReload(s, 1030000), false);
  assert.equal(mayAutoReload(s, 1070000), true);
});

test('a remembered session belongs to one sign-in, expires, and never covers blocked accounts', () => {
  const s = storage(), token = 'a'.repeat(40) + 'one', student = { id: '1' };
  saveSession(s, token, { student, studentState: 'active_member' }, 1000);
  assert.equal(readSession(s, token, 2000).student.id, '1');
  assert.equal(readSession(s, 'another-token', 2000), null);
  assert.equal(readSession(s, '', 2000), null);
  assert.equal(readSession(s, token, 1000 + 13 * 3600000), null);
  for (const state of ['suspended', 'membership_expired', 'awaiting_payment', 'anonymous']) {
    saveSession(s, token, { student, studentState: 'active_member' }, 1000);
    saveSession(s, token, { student, studentState: state }, 1000);
    assert.equal(readSession(s, token, 2000), null, state);
  }
  saveSession(s, token, { student, studentState: 'active_member' }, 1000); clearSession(s);
  assert.equal(readSession(s, token, 2000), null);
});

test('styles from other websites never hold up the classroom', async () => {
  const marker = { before(link) { if (!/^https:/.test(link.href)) queueMicrotask(() => link.onload()); } };
  const load = createPortalStyleLoader({ createElement: () => ({}), querySelector: () => marker });
  const winner = await Promise.race([load('/app').then(() => 'ready'), new Promise(r => setTimeout(() => r('blocked'), 300))]);
  assert.equal(winner, 'ready');
  assert.ok(portalStyles.some(href => href.startsWith('https://')));
});

test('classroom style files only import files that exist on this site', () => {
  for (const href of portalStyles.filter(h => h.startsWith('/'))) {
    const css = fs.readFileSync('public' + href, 'utf8');
    for (const [, target] of css.matchAll(/@import\s+(?:url\()?['"]?([^'")\s;]+)/g)) {
      assert.ok(!/^(https?:)?\/\//.test(target), href + ' imports ' + target);
      assert.ok(fs.existsSync(path.join('public', path.dirname(href), target.split('?')[0])), href + ' imports missing ' + target);
    }
  }
});

test('the direct API route is used only after the API has accepted this site', async () => {
  const saved = { window: globalThis.window, fetch: globalThis.fetch, localStorage: globalThis.localStorage };
  const direct = 'https://api.ayurvedasidhi.com/pratyaksh/api/student/me';
  try {
    globalThis.window = { location: { hostname: 'example.vercel.app', origin: 'https://example.vercel.app' } };
    Object.defineProperty(globalThis, 'localStorage', { value: storage(), configurable: true, writable: true });
    const api = await import('../src/services/apiBase.js?route-test');
    assert.equal(api.resolveApiUrl('/api/student/me'), '/api/student/me');
    globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
    assert.equal(await api.checkDirectRoute(), false);
    assert.equal(api.resolveApiUrl('/api/student/me'), '/api/student/me');
    globalThis.fetch = async () => ({ ok: true });
    assert.equal(await api.checkDirectRoute(), true);
    assert.equal(api.resolveApiUrl('/api/student/me'), direct);
    globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
    await api.checkDirectRoute();
    assert.equal(api.resolveApiUrl('/api/student/me'), '/api/student/me');
  } finally {
    globalThis.window = saved.window; globalThis.fetch = saved.fetch;
    Object.defineProperty(globalThis, 'localStorage', { value: saved.localStorage, configurable: true, writable: true });
  }
});