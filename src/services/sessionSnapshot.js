// Remembers the last confirmed classroom session so a returning student sees the
// page at once while the server re-checks it in the background. This only decides
// what is drawn first: every lesson, test and payment is still authorised by the API.
const KEY = 'ayur_session_v1';
const MAX_AGE_MS = 12 * 60 * 60 * 1000;
const NEVER_REMEMBER = new Set(['anonymous', 'awaiting_payment', 'email_verification_pending', 'membership_expired', 'suspended']);
const mark = token => String(token || '').slice(-24);

export function readSession(storage, token, now = Date.now()) {
  if (!token) return null;
  try {
    const saved = JSON.parse(storage.getItem(KEY) || 'null');
    if (!saved?.student || saved.mark !== mark(token) || now - saved.at > MAX_AGE_MS || now < saved.at) return null;
    if (!saved.studentState || NEVER_REMEMBER.has(saved.studentState)) return null;
    return saved;
  } catch {
    return null;
  }
}

export function saveSession(storage, token, { student, membership, studentState }, now = Date.now()) {
  if (!token || !student || !studentState || NEVER_REMEMBER.has(studentState)) return clearSession(storage);
  try {
    storage.setItem(KEY, JSON.stringify({ mark: mark(token), at: now, student, membership: membership || null, studentState }));
  } catch {}
}

export function clearSession(storage) {
  try { storage.removeItem(KEY); } catch {}
}
