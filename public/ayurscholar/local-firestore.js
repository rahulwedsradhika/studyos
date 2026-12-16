// 100% Local Firestore Shim — routes all collection/doc reads & writes to localhost /api/local-fs/*

// Minimal RxJS-compatible Observable
function makeObservable(producer) {
  return {
    subscribe(observerOrNext, errorCb, completeCb) {
      const obs = typeof observerOrNext === 'function'
        ? { next: observerOrNext, error: errorCb || (() => {}), complete: completeCb || (() => {}) }
        : (observerOrNext || { next: () => {}, error: () => {}, complete: () => {} });
      let closed = false;
      const sub = { unsubscribe() { closed = true; } };
      Promise.resolve().then(() => {
        if (!closed) producer(obs, () => closed);
      });
      return sub;
    },
    pipe(...ops) {
      // Basic pipe support if any caller pipes RxJS operators
      return ops.reduce((acc, fn) => fn(acc), this);
    }
  };
}

export function EI(firestore, ...segments) {
  return { __type: 'col', path: segments.filter(Boolean).join('/') };
}

export function dm(firestore, ...segments) {
  return { __type: 'doc', path: segments.filter(Boolean).join('/') };
}

export function RI(field, op, value) {
  return { __where: true, field, op, value };
}

export function Tm(field, dir = 'asc') {
  return { __orderBy: true, field, dir };
}

export function SI(colRef, ...constraints) {
  const flat = constraints.flat().filter(Boolean);
  return {
    __type: 'query',
    path: colRef.path,
    wheres: flat.filter(c => c.__where),
    orders: flat.filter(c => c.__orderBy)
  };
}

function getApiBase() {
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app')) {
    return 'https://api.ayurvedasidhi.com/pratyaksh/api/ayurscholar';
  }
  return (window.__AYU_CONFIG__ && window.__AYU_CONFIG__.apiBaseUrl) || '/api/ayurscholar';
}

function getAuthToken() {
  try {
    return localStorage.getItem('ayur_admin_token') || localStorage.getItem('ayur_auth_token') || '';
  } catch {
    return '';
  }
}

function authHeaders(withJson = true) {
  const headers = withJson ? { 'Content-Type': 'application/json' } : {};
  const token = getAuthToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function rewriteMediaUrls(val) {
  if (typeof val === 'string') {
    if (val.startsWith('/local-media/')) {
      const token = getAuthToken();
      const base = `${getApiBase()}${val}`;
      return token ? `${base}?token=${encodeURIComponent(token)}` : base;
    }
    return val;
  }
  if (Array.isArray(val)) return val.map(rewriteMediaUrls);
  if (val && typeof val === 'object') {
    let changed = false;
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      const next = rewriteMediaUrls(v);
      if (next !== v) changed = true;
      out[k] = next;
    }
    return changed ? out : val;
  }
  return val;
}

let authVerifiedPromise = null;
function getStudentMeUrl() {
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app')) {
    return 'https://api.ayurvedasidhi.com/pratyaksh/api/student/me';
  }
  return '/api/student/me';
}

function ensureAuthorized() {
  if (!authVerifiedPromise) {
    const token = getAuthToken();
    if (!token) {
      return Promise.reject(new Error('Unauthorized'));
    }
    authVerifiedPromise = fetch(getStudentMeUrl(), { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Auth failed (${res.status})`);
        const json = await res.json();
        if (!json?.status || !json?.student?.ayurscholarEnabled) {
          throw new Error('AyuScholar access is not enabled for your account.');
        }
        return true;
      })
      .catch((err) => {
        authVerifiedPromise = null;
        throw err;
      });
  }
  return authVerifiedPromise;
}

let bootstrapPromise = null;
let bootstrapCollections = null;
const lazyCollectionCache = new Map();
const lazyCollectionPromises = new Map();

function ensureBootstrap() {
  if (bootstrapCollections) return Promise.resolve(bootstrapCollections);
  try {
    const cached = sessionStorage.getItem('ayurscholar_bootstrap_v4');
    if (cached) {
      bootstrapCollections = JSON.parse(cached);
      return ensureAuthorized().then(() => bootstrapCollections);
    }
  } catch {}
  if (!bootstrapPromise) {
    bootstrapPromise = Promise.all([
      ensureAuthorized(),
      fetch('/ayurscholar/data/bootstrap.json').then(r => {
        if (!r.ok) throw new Error(`Bootstrap CDN error (${r.status})`);
        return r.json();
      })
    ])
      .then(([, cols]) => {
        bootstrapCollections = cols || {};
        try {
          sessionStorage.setItem('ayurscholar_bootstrap_v4', JSON.stringify(bootstrapCollections));
        } catch {}
        return bootstrapCollections;
      })
      .catch((err) => {
        bootstrapPromise = null;
        throw err;
      });
  }
  return bootstrapPromise;
}

function ensureLazyCollection(name) {
  if (lazyCollectionCache.has(name)) return Promise.resolve(lazyCollectionCache.get(name));
  if (!lazyCollectionPromises.has(name)) {
    const p = Promise.all([
      ensureAuthorized(),
      fetch(`/ayurscholar/data/${name}.json`).then(r => {
        if (!r.ok) throw new Error(`${name} CDN error (${r.status})`);
        return r.json();
      })
    ])
      .then(([, rows]) => {
        const list = Array.isArray(rows) ? rows : [];
        lazyCollectionCache.set(name, list);
        return list;
      })
      .catch((err) => {
        lazyCollectionPromises.delete(name);
        throw err;
      });
    lazyCollectionPromises.set(name, p);
  }
  return lazyCollectionPromises.get(name);
}

function matchWhereLocal(doc, w) {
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

const queryCache = new Map();
const MAX_CONCURRENT_QUERIES = 4;
let activeQueries = 0;
const queryQueue = [];

function runQueuedFetch(url, options) {
  return new Promise((resolve, reject) => {
    const exec = () => {
      activeQueries++;
      fetch(url, options)
        .then(resolve, reject)
        .finally(() => {
          activeQueries--;
          if (queryQueue.length > 0) queryQueue.shift()();
        });
    };
    if (activeQueries < MAX_CONCURRENT_QUERIES) exec();
    else queryQueue.push(exec);
  });
}

export async function DI(queryOrCol) {
  const colPath = String(queryOrCol.path || '');
  const parts = colPath.split('/').filter(Boolean);
  let rows = null;
  if (parts.length === 1 && (colPath === 'videos' || colPath === 'testset')) {
    rows = [...(await ensureLazyCollection(colPath))];
  } else if (parts.length === 1 || (parts.length === 3 && parts[0] === 'questionBankSeries' && parts[2] === 'tests')) {
    const cols = await ensureBootstrap();
    if (parts.length === 1 && Object.prototype.hasOwnProperty.call(cols, colPath)) {
      rows = [...(cols[colPath] || [])];
    } else if (parts.length === 3 && cols.__qbankTests) {
      rows = [...(cols.__qbankTests[parts[1]] || [])];
    }
  }
  if (rows !== null) {
    for (const w of (queryOrCol.wheres || [])) {
      if ((w.field === 'userId' || w.field === 'UserId' || w.field === 'user_id') && w.op === '==') continue;
      rows = rows.filter((doc) => matchWhereLocal(doc, w));
    }
    const orders = queryOrCol.orders || [];
    for (let i = orders.length - 1; i >= 0; i--) {
      const o = orders[i];
      rows.sort((a, b) => {
        const av = a[o.field] ?? '';
        const bv = b[o.field] ?? '';
        const cmp = av < bv ? -1 : av > bv ? 1 : 0;
        return o.dir === 'desc' ? -cmp : cmp;
      });
    }
    const docs = rows.map(d => {
      const mapped = rewriteMediaUrls(d);
      return { id: mapped.id, data: () => mapped };
    });
    return { docs, empty: docs.length === 0, size: docs.length };
  }
  const cacheKey = JSON.stringify({ path: colPath, wheres: queryOrCol.wheres || [], orders: queryOrCol.orders || [] });
  const isCatalogRead = colPath === 'videos' || colPath === 'testset' || colPath === 'customNotification' || colPath.includes('/');
  if (isCatalogRead && queryCache.has(cacheKey)) {
    const cachedDocs = queryCache.get(cacheKey);
    return { docs: cachedDocs, empty: cachedDocs.length === 0, size: cachedDocs.length };
  }
  const res = await runQueuedFetch(`${getApiBase()}/local-fs/query`, {
    method: 'POST',
    headers: authHeaders(),
    body: cacheKey
  });
  if (!res.ok) throw new Error(`AyuScholar API error (${res.status})`);
  const json = await res.json();
  const docs = (json.docs || []).map(d => {
    const mapped = rewriteMediaUrls(d);
    return {
      id: mapped.id,
      data: () => mapped
    };
  });
  if (isCatalogRead) queryCache.set(cacheKey, docs);
  return { docs, empty: docs.length === 0, size: docs.length };
}

export async function kI(docRef) {
  const parts = String(docRef.path || '').split('/').filter(Boolean);
  if (parts.length === 2) {
    if (parts[0] === 'videos' || parts[0] === 'testset') {
      const list = await ensureLazyCollection(parts[0]);
      const found = list.find(r => r.id === parts[1]);
      const mapped = found ? rewriteMediaUrls(found) : null;
      return { id: parts[1], exists: () => !!found, data: () => mapped };
    }
    const cols = await ensureBootstrap();
    if (Object.prototype.hasOwnProperty.call(cols, parts[0])) {
      const found = (cols[parts[0]] || []).find(r => r.id === parts[1]);
      const mapped = found ? rewriteMediaUrls(found) : null;
      return { id: parts[1], exists: () => !!found, data: () => mapped };
    }
  }
  const res = await fetch(`${getApiBase()}/local-fs/doc`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ path: docRef.path })
  });
  if (!res.ok) throw new Error(`AyuScholar API error (${res.status})`);
  const json = await res.json();
  const mapped = json.data ? rewriteMediaUrls(json.data) : null;
  return {
    id: json.id,
    exists: () => !!json.exists,
    data: () => mapped
  };
}

export function _S(queryOrCol, opts) {
  return makeObservable(async (obs, isClosed) => {
    try {
      const snap = await DI(queryOrCol);
      if (!isClosed()) {
        obs.next(snap.docs.map(d => d.data()));
        if (obs.complete) obs.complete();
      }
    } catch (err) {
      if (!isClosed() && obs.error) obs.error(err);
    }
  });
}

export async function xI(colRef, data) {
  const res = await fetch(`${getApiBase()}/local-fs/write`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ op: 'add', path: colRef.path, data })
  });
  return res.json();
}

export async function NI(docRef, data, opts) {
  const res = await fetch(`${getApiBase()}/local-fs/write`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ op: 'set', path: docRef.path, data, merge: !!(opts && opts.merge) })
  });
  return res.json();
}

export async function OI(docRef, data) {
  const res = await fetch(`${getApiBase()}/local-fs/write`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ op: 'update', path: docRef.path, data })
  });
  return res.json();
}

export async function VI(docRef) {
  const res = await fetch(`${getApiBase()}/local-fs/write`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ op: 'delete', path: docRef.path })
  });
  return res.json();
}

export class jl {
  constructor() {}
  verify() { return Promise.resolve('local-recaptcha'); }
  clear() {}
}

export {
  dm as A,
  _S as D,
  jl as I,
  xI as J,
  kI as L,
  EI as a,
  NI as c,
  SI as h,
  RI as p,
  DI as r,
  OI as u,
  VI as x,
  Tm as y
};
