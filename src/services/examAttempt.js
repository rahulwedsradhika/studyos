// A running test is kept on this device, so a refresh, a closed browser or a lost connection never loses an answer
// and never restarts the clock. One entry per student and paper.
const PREFIX = 'ayur_exam:';
const KEEP_MS = 3 * 86400000; // a finished clock with unsent answers waits this long
const keyOf = (studentId, paperId) => `${PREFIX}${studentId}:${paperId}`;
const parse = text => { try { return JSON.parse(text); } catch { return null; } };

export function dropAttempt(studentId, paperId, storage = globalThis.localStorage) {
  try { storage.removeItem(keyOf(studentId, paperId)); } catch { /* storage unavailable */ }
}

export function saveAttempt(studentId, paperId, attempt, storage = globalThis.localStorage) {
  try { storage.setItem(keyOf(studentId, paperId), JSON.stringify(attempt)); } catch { /* storage full or blocked: the test goes on in this tab */ }
}

/** The attempt to continue, or null. When its time is over but it has answers it is still returned, to be submitted. */
export function readAttempt(studentId, paperId, questions, storage = globalThis.localStorage, now = Date.now()) {
  try {
    for (const key of Array.from({ length: storage.length }, (_, i) => storage.key(i))) {
      if (key?.startsWith(PREFIX) && !(parse(storage.getItem(key))?.deadline > now - KEEP_MS)) storage.removeItem(key);
    }
    const saved = parse(storage.getItem(keyOf(studentId, paperId)));
    if (!saved?.startedAt || !saved.deadline) return null;
    const known = new Map(questions.map(question => [question._id, question.options.map(option => option.key)]));
    const answers = Object.fromEntries(Object.entries(saved.answers || {}).filter(([id, key]) => known.get(id)?.includes(key)));
    if (now >= saved.deadline && !Object.keys(answers).length) { dropAttempt(studentId, paperId, storage); return null; }
    return {
      startedAt: saved.startedAt, deadline: saved.deadline, answers,
      marked: (saved.marked || []).filter(id => known.has(id)),
      visited: (saved.visited || []).filter(id => known.has(id)),
      index: Number.isInteger(saved.index) && saved.index >= 0 && saved.index < questions.length ? saved.index : 0,
    };
  } catch { return null; }
}

/** What each question's button in the navigator shows. */
export function statusesOf(questions, attempt) {
  const marked = new Set(attempt?.marked), visited = new Set(attempt?.visited), index = attempt?.index || 0;
  return Object.fromEntries(questions.map((question, i) => [question._id,
    marked.has(question._id) ? 'marked' : attempt?.answers[question._id] ? 'answered' : i === index || visited.has(question._id) ? 'unanswered' : 'not-visited']));
}

/** Only a connection problem is tried again by itself; a refusal from the server needs the student. */
export const isConnectionProblem = error => error?.status ? [502, 503, 504].includes(error.status) : ['TypeError', 'AbortError', 'TimeoutError'].includes(error?.name);
