import test from 'node:test';
import assert from 'node:assert/strict';
import { canDownloadNotes, noteFileName, saveWay } from '../src/services/noteDownload.js';

test('the file carries the title of the note, safe for every device', () => {
  assert.equal(noteFileName('Rasa Panchak'), 'Rasa Panchak.pdf');
  assert.equal(noteFileName('Sutra 1/2: "Dosha"?\n part.pdf'), 'Sutra 1 2 Dosha part.pdf');
  assert.equal(noteFileName('..\\..\\x'), 'x.pdf');
  for (const empty of ['', null, undefined, ' .pdf', '///']) assert.equal(noteFileName(empty), 'Lecture notes.pdf');
  const hindi = noteFileName('चरक संहिता सूत्रस्थान '.repeat(12));
  assert.match(hindi, /^चरक संहिता/);
  assert.ok(Buffer.byteLength(hindi) <= 190);
});

test('the old brand name never gets into a file name, but the Ayurveda word Pratyaksha stays', () => {
  for (const title of ['Pratyaksh Ayurveda - Rasa', 'Rasa | PratyakshAyurveda', 'PRATYAKSH_AYURVED Rasa', 'प्रत्यक्ष आयुर्वेद Rasa']) assert.equal(noteFileName(title), 'Rasa.pdf');
  assert.equal(noteFileName('Pratyaksha Pramana'), 'Pratyaksha Pramana.pdf');
});

test('students and demo links can download, visitors cannot', () => {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const signIn = token => Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: key => key === 'ayur_auth_token' ? token : null } });
  try {
    signIn('eyJ.student'); assert.equal(canDownloadNotes(), true);
    signIn('demo_abc.def'); assert.equal(canDownloadNotes(), true);
    signIn(null); assert.equal(canDownloadNotes(), false);
  } finally { if (before) Object.defineProperty(globalThis, 'localStorage', before); else delete globalThis.localStorage; }
});

test('each browser saves the way it can', () => {
  const android = 'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36';
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
  const safari = iphone + ' Version/18.0 Mobile/15E148 Safari/604.1';
  assert.equal(saveWay({ ua: android }), 'file');
  assert.equal(saveWay({ ua: android.replace('K)', 'K; wv)') }), 'outside');
  assert.equal(saveWay({ ua: android, telegram: true, shares: true }), 'outside');
  assert.equal(saveWay({ ua: 'Mozilla/5.0 (Windows NT 10.0) Chrome/143.0 Safari/537.36', shares: true }), 'file');
  assert.equal(saveWay({ ua: safari, shares: true }), 'file');
  assert.equal(saveWay({ ua: safari, standalone: true, shares: true }), 'share');
  assert.equal(saveWay({ ua: iphone, telegram: true, shares: true }), 'share');
  assert.equal(saveWay({ ua: iphone, telegram: true }), 'outside');
});
