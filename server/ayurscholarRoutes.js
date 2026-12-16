import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function firstExistingDir(candidates) {
  for (const dir of candidates) {
    if (dir && fs.existsSync(dir)) return dir;
  }
  return candidates.find(Boolean) || '';
}

function matchWhere(doc, w) {
  const val = doc[w.field];
  switch (w.op) {
    case '==': return val === w.value;
    case '!=': return val !== w.value;
    case 'in': return Array.isArray(w.value) && w.value.includes(val);
    case 'not-in': return Array.isArray(w.value) && !w.value.includes(val);
    case 'array-contains': return Array.isArray(val) && val.includes(w.value);
    case '>': return val > w.value;
    case '>=': return val >= w.value;
    case '<': return val < w.value;
    case '<=': return val <= w.value;
    default: return true;
  }
}

export function createAyurscholarRouter({ db, getAuthenticatedStudent, persistentStorageDir }) {
  const router = express.Router();

  const dataDir = firstExistingDir([
    process.env.AYURSCHOLAR_DATA_DIR,
    persistentStorageDir ? path.join(persistentStorageDir, 'ayurscholar', 'data') : '',
    path.resolve(__dirname, '../../Ayurscholar/data'),
    'C:/Users/targe/Downloads/Telegram Desktop/Ayurscholar/data'
  ]);

  const mediaDir = firstExistingDir([
    process.env.AYURSCHOLAR_MEDIA_DIR,
    persistentStorageDir ? path.join(persistentStorageDir, 'ayurscholar', 'local-media') : '',
    path.resolve(__dirname, '../../Ayurscholar/public/local-media'),
    'C:/Users/targe/Downloads/Telegram Desktop/Ayurscholar/public/local-media'
  ]);

  const userStateDir = persistentStorageDir
    ? path.join(persistentStorageDir, 'ayurscholar', 'user-state')
    : path.resolve(__dirname, '../.ayurscholar-state');

  let catalog = {};
  const loadCatalog = () => {
    const catalogPath = path.join(dataDir, 'catalog.json');
    try {
      if (fs.existsSync(catalogPath)) {
        catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
        return true;
      }
    } catch (err) {
      console.error('[AyuScholar] Failed to load catalog.json:', err.message);
    }
    return false;
  };
  loadCatalog();

  let ensuredColumn = false;
  async function ensureAyurscholarColumn() {
    if (ensuredColumn) return;
    try {
      await db.prepare('SELECT ayurscholar_enabled FROM students LIMIT 1').get();
      ensuredColumn = true;
    } catch {
      try {
        await db.exec('ALTER TABLE students ADD COLUMN ayurscholar_enabled TINYINT(1) NOT NULL DEFAULT 0');
      } catch {}
      ensuredColumn = true;
    }
  }
  ensureAyurscholarColumn().catch(() => {});

  function loadStudentState(student) {
    const safeId = String(student.id).replace(/[^a-zA-Z0-9_-]/g, '_');
    const stateFile = path.join(userStateDir, `${safeId}.json`);
    const baseProfile = {
      id: student.id,
      Name: student.full_name || 'Ayurveda Scholar',
      Email: student.email || '',
      Mobile: student.phone || '',
      College: 'Pratyaksh Ayurveda',
      Batch: 'AyuScholar Pro',
      State: 'India',
      TargetExam: student.exam_goal || 'AIAPGET & UPSC AMO'
    };
    try {
      if (fs.existsSync(stateFile)) {
        const parsed = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
        return {
          profile: { ...baseProfile, ...(parsed.profile || {}) },
          testScores: parsed.testScores || [],
          bookmarkedQuestions: parsed.bookmarkedQuestions || [],
          bookmarkedVideos: parsed.bookmarkedVideos || [],
          questionNotes: parsed.questionNotes || {},
          completedTasks: parsed.completedTasks || [],
          reportedQuestions: parsed.reportedQuestions || [],
          queries: parsed.queries || [],
          seenNotifications: parsed.seenNotifications || []
        };
      }
    } catch {}
    return {
      profile: baseProfile,
      testScores: [],
      bookmarkedQuestions: [],
      bookmarkedVideos: [],
      questionNotes: {},
      completedTasks: [],
      reportedQuestions: [],
      queries: [],
      seenNotifications: []
    };
  }

  function saveStudentState(studentId, state) {
    const safeId = String(studentId).replace(/[^a-zA-Z0-9_-]/g, '_');
    fs.mkdirSync(userStateDir, { recursive: true });
    fs.writeFileSync(path.join(userStateDir, `${safeId}.json`), JSON.stringify(state, null, 2));
  }

  async function requireAyurscholarAccess(req, res, next) {
    try {
      let effectiveReq = req;
      const queryToken = typeof req.query?.token === 'string' ? req.query.token.trim() : '';
      if (!req.headers?.authorization && queryToken) {
        effectiveReq = {
          ...req,
          headers: { ...req.headers, authorization: `Bearer ${queryToken}` }
        };
      }
      const student = await getAuthenticatedStudent(effectiveReq);
      if (!student) {
        return res.status(401).json({ status: false, message: 'Unauthorized. Please sign in to Pratyaksh Ayurveda.' });
      }
      if (student.is_demo) {
        return res.status(403).json({ status: false, message: 'AyuScholar access is not available for demo accounts.' });
      }
      const row = await db.prepare('SELECT ayurscholar_enabled FROM students WHERE id = ?').get(student.id);
      if (!Number(row?.ayurscholar_enabled)) {
        return res.status(403).json({ status: false, message: 'AyuScholar access is not enabled for your account. Contact admin to enable it.' });
      }
      req.ayurStudent = student;
      next();
    } catch (err) {
      res.status(500).json({ status: false, message: err.message || 'Failed to verify AyuScholar access.' });
    }
  }

  function getLocalCollectionRows(colPath, student) {
    const parts = String(colPath || '').split('/').filter(Boolean);
    if (parts.length === 1) {
      const col = parts[0];
      if (col === 'Permission') {
        return [{ id: 'local-perm', batch: ['A'], categoryNewId: 'ALL', AIAPGETTest: true, Grand: true, Notes: true, Revision: true }];
      }
      const state = loadStudentState(student);
      if (col === 'Users') return [state.profile];
      if (col === 'testscore') return state.testScores || [];
      if (col === 'completedTask') return (state.completedTasks || []).map((id) => ({ id, taskId: id, userId: student.id }));
      if (col === 'bookmarkedQuestions') return state.bookmarkedQuestions || [];
      if (col === 'bookmarkedVideos') return state.bookmarkedVideos || [];
      if (col === 'notesQuestions') return Object.values(state.questionNotes || {});
      if (col === 'reportedQuestion') return state.reportedQuestions || [];
      if (col === 'Enquery' || col === 'course_report') return state.queries || [];
      if (col === 'seenUserCustomNotification') return (state.seenNotifications || []).map((id) => ({ id, userId: student.id }));
      return catalog[col] || [];
    }
    if (parts.length === 3 && parts[0] === 'questionBankSeries' && parts[2] === 'tests') {
      const f = path.join(dataDir, 'qbank_tests', `${path.basename(parts[1])}.json`);
      if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
      return catalog.qbankTests?.[parts[1]] || [];
    }
    if (parts.length === 3 && parts[0] === 'testset' && parts[2] === 'QuesitonSet') {
      const f = path.join(dataDir, 'questions', `testset_${path.basename(parts[1])}.json`);
      if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
      return catalog.questionSets?.[`testset/${parts[1]}`] || [];
    }
    if (parts.length === 5 && parts[0] === 'questionBankSeries' && parts[2] === 'tests' && parts[4] === 'QuesitonSet') {
      const f = path.join(dataDir, 'questions', `qbank_${path.basename(parts[1])}_${path.basename(parts[3])}.json`);
      if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
      return catalog.questionSets?.[`qbank/${parts[1]}/${parts[3]}`] || [];
    }
    return [];
  }

  router.get('/healthz', (_req, res) => {
    res.json({
      ok: true,
      collections: Object.keys(catalog).length,
      hasDataDir: Boolean(dataDir && fs.existsSync(path.join(dataDir, 'catalog.json'))),
      hasMediaDir: Boolean(mediaDir && fs.existsSync(mediaDir))
    });
  });

  router.use(requireAyurscholarAccess);

  router.post('/local-fs/query', express.json({ limit: '2mb' }), (req, res) => {
    const { path: colPath, wheres = [], orders = [] } = req.body || {};
    let rows = [...getLocalCollectionRows(colPath, req.ayurStudent)];
    for (const w of wheres) {
      if ((w.field === 'userId' || w.field === 'UserId' || w.field === 'user_id') && w.op === '==') continue;
      rows = rows.filter((doc) => matchWhere(doc, w));
    }
    for (let i = orders.length - 1; i >= 0; i--) {
      const o = orders[i];
      rows.sort((a, b) => {
        const av = a[o.field] ?? '';
        const bv = b[o.field] ?? '';
        const cmp = av < bv ? -1 : av > bv ? 1 : 0;
        return o.dir === 'desc' ? -cmp : cmp;
      });
    }
    res.json({ docs: rows });
  });

  router.post('/local-fs/doc', express.json({ limit: '1mb' }), (req, res) => {
    const { path: docPath } = req.body || {};
    const parts = String(docPath || '').split('/').filter(Boolean);
    if (parts.length >= 2) {
      const id = parts.pop();
      const colPath = parts.join('/');
      const rows = getLocalCollectionRows(colPath, req.ayurStudent);
      const found = rows.find((r) => r.id === id);
      if (found) return res.json({ exists: true, id, data: found });
    }
    res.json({ exists: false, id: parts[parts.length - 1] || '', data: null });
  });

  router.post('/local-fs/write', express.json({ limit: '2mb' }), (req, res) => {
    const { op, path: targetPath, data } = req.body || {};
    const parts = String(targetPath || '').split('/').filter(Boolean);
    const col = parts[0];
    const docId = parts[1] || `local_${Date.now()}`;
    const state = loadStudentState(req.ayurStudent);

    if (col === 'Users' && data) {
      state.profile = { ...state.profile, ...data };
    } else if (col === 'testscore' && data) {
      state.testScores.unshift({ id: docId, submittedAt: new Date().toISOString(), ...data });
    } else if (col === 'bookmarkedQuestions') {
      if (op === 'delete') state.bookmarkedQuestions = state.bookmarkedQuestions.filter((q) => !docId.includes(q.id));
      else if (data) state.bookmarkedQuestions.unshift({ id: docId, ...(data.question || data) });
    } else if (col === 'bookmarkedVideos') {
      if (op === 'delete') state.bookmarkedVideos = state.bookmarkedVideos.filter((v) => !docId.includes(v.id));
      else if (data) state.bookmarkedVideos.unshift({ id: docId, ...(data.video || data) });
    } else if (col === 'notesQuestions') {
      if (op === 'delete') delete state.questionNotes[docId];
      else if (data) state.questionNotes[docId] = { id: docId, ...data };
    } else if (col === 'completedTask' && data) {
      if (op === 'delete') state.completedTasks = state.completedTasks.filter((t) => t !== docId && t !== data.taskId);
      else state.completedTasks.push(data.taskId || docId);
    } else if (col === 'reportedQuestion' && data) {
      state.reportedQuestions.unshift({ id: docId, ...data });
    } else if ((col === 'Enquery' || col === 'course_report') && data) {
      state.queries.unshift({ id: docId, ...data });
    } else if (col === 'seenUserCustomNotification' && data) {
      state.seenNotifications = state.seenNotifications || [];
      state.seenNotifications.push(data.notificationId || docId);
    }
    saveStudentState(req.ayurStudent.id, state);
    res.json({ ok: true, id: docId });
  });

  router.post('/local-fs/reload', (_req, res) => {
    const ok = loadCatalog();
    res.json({ ok, collections: Object.keys(catalog).length });
  });

  if (mediaDir) {
    router.use('/local-media', express.static(mediaDir, {
      maxAge: '7d',
      acceptRanges: true
    }));
  }

  return router;
}
