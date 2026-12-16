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
  return (window.__AYU_CONFIG__ && window.__AYU_CONFIG__.apiBaseUrl) || '/api/ayurscholar';
}

function getAuthToken() {
  try {
    return localStorage.getItem('ayur_admin_token') || localStorage.getItem('ayur_auth_token') || '';
  } catch {
    return '';
  }
}

function authHeaders() {
  const headers = { 'Content-Type': 'application/json' };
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
    const out = {};
    for (const [k, v] of Object.entries(val)) out[k] = rewriteMediaUrls(v);
    return out;
  }
  return val;
}

export async function DI(queryOrCol) {
  const res = await fetch(`${getApiBase()}/local-fs/query`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({
      path: queryOrCol.path,
      wheres: queryOrCol.wheres || [],
      orders: queryOrCol.orders || []
    })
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
  return { docs, empty: docs.length === 0, size: docs.length };
}

export async function kI(docRef) {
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
