import test from 'node:test';
import assert from 'node:assert/strict';
import { dropAttempt, isConnectionProblem, readAttempt, saveAttempt, statusesOf } from '../src/services/examAttempt.js';

const makeStorage = () => {
  const map = new Map();
  return { get length() { return map.size; }, key: i => [...map.keys()][i] ?? null, getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: k => map.delete(k) };
};
const questions = ['q1', 'q2', 'q3', 'q4'].map(_id => ({ _id, options: ['A', 'B', 'C', 'D'].map(key => ({ key })) }));
const running = { startedAt: 1000, deadline: 61000, answers: { q1: 'B' }, marked: ['q2'], visited: ['q3'], index: 2 };

test('a running test continues with its answers, marks, place and end time', () => {
  const storage = makeStorage();
  saveAttempt(7, 'paper', running, storage);
  assert.deepEqual(readAttempt(7, 'paper', questions, storage, 30000), running);
  assert.deepEqual(statusesOf(questions, running), { q1: 'answered', q2: 'marked', q3: 'unanswered', q4: 'not-visited' });
});

test('another student or another paper never sees it', () => {
  const storage = makeStorage();
  saveAttempt(7, 'paper', running, storage);
  assert.equal(readAttempt(8, 'paper', questions, storage, 30000), null);
  assert.equal(readAttempt(7, 'other', questions, storage, 30000), null);
});

test('after the time is over only an attempt with answers is kept, to be submitted', () => {
  const storage = makeStorage();
  saveAttempt(7, 'paper', running, storage);
  assert.deepEqual(readAttempt(7, 'paper', questions, storage, 70000).answers, { q1: 'B' });
  saveAttempt(7, 'empty', { ...running, answers: {} }, storage);
  assert.equal(readAttempt(7, 'empty', questions, storage, 70000), null);
  assert.equal(readAttempt(7, 'paper', questions, storage, 61000 + 4 * 86400000), null);
  assert.equal(storage.length, 0);
});

test('answers to questions or options that no longer exist are left out', () => {
  const storage = makeStorage();
  saveAttempt(7, 'paper', { ...running, answers: { q1: 'B', gone: 'A', q4: 'E' }, index: 9 }, storage);
  const attempt = readAttempt(7, 'paper', questions, storage, 30000);
  assert.deepEqual(attempt.answers, { q1: 'B' });
  assert.equal(attempt.index, 0);
});

test('a submitted test is forgotten and damaged or blocked storage never breaks the page', () => {
  const storage = makeStorage();
  saveAttempt(7, 'paper', running, storage);
  dropAttempt(7, 'paper', storage);
  assert.equal(storage.length, 0);
  storage.setItem('ayur_exam:7:paper', '{broken');
  assert.equal(readAttempt(7, 'paper', questions, storage, 30000), null);
  const blocked = { get length() { throw Error('blocked'); }, setItem() { throw Error('blocked'); }, removeItem() { throw Error('blocked'); } };
  saveAttempt(7, 'paper', running, blocked);
  dropAttempt(7, 'paper', blocked);
  assert.equal(readAttempt(7, 'paper', questions, blocked, 30000), null);
});

test('only connection problems are sent again by themselves', () => {
  assert.equal(isConnectionProblem(new TypeError('Failed to fetch')), true);
  assert.equal(isConnectionProblem(Object.assign(new Error('busy'), { status: 503 })), true);
  assert.equal(isConnectionProblem(Object.assign(new Error('no'), { status: 500 })), false);
  assert.equal(isConnectionProblem(Object.assign(new Error('sign in'), { status: 401 })), false);
});
