import { studentFetch } from './studentFetch';
import { readSaved, writeSaved } from './savedData';

// Lectures the server could not store are remembered on this device, so Home still shows them.
// Guests with a demo link have no student record, so the server never stores their history.
const NAME = 'lecture-history', MONTH = 30 * 24 * 60 * 60 * 1000;
const keyOf = item => `${item.chapter_id}/${item.lecture_id}`;
const onDevice = () => readSaved(NAME, MONTH) || [];
const isGuest = () => !localStorage.getItem('ayur_admin_token') && (localStorage.getItem('ayur_auth_token') || '').startsWith('demo_');

/** The server's history and the device's together: each lecture once, the latest first. */
export function withDeviceHistory(lectures = []) {
  const latest = new Map();
  for (const item of [...lectures, ...onDevice()]) {
    const known = latest.get(keyOf(item));
    if (!known || Date.parse(item.last_watched_at) > Date.parse(known.last_watched_at)) latest.set(keyOf(item), item);
  }
  return [...latest.values()].sort((a, b) => Date.parse(b.last_watched_at) - Date.parse(a.last_watched_at)).slice(0, 50);
}

async function saveOnServer(body) {
  const response = await studentFetch('/api/student/activity/lecture', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify(body)
  });
  return response.ok && Boolean((await response.json()).status);
}

/** Never throws: a history problem must not disturb the lecture. */
export async function saveLectureHistory({ lectureId, chapterId, positionSeconds, title, chapterTitle }) {
  const item = { chapter_id: chapterId, lecture_id: lectureId, title: title || 'Lecture', chapter_title: chapterTitle || '', position_seconds: positionSeconds || 0, last_watched_at: new Date().toISOString() };
  const stored = !isGuest() && await saveOnServer({ lectureId, chapterId, positionSeconds }).catch(() => false);
  const others = onDevice().filter(known => keyOf(known) !== keyOf(item));
  writeSaved(NAME, stored ? others : [item, ...others].slice(0, 50));
  window.dispatchEvent(new Event('student-activity-saved'));
}
