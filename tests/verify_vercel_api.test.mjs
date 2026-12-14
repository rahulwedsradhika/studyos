import test from 'node:test';
import assert from 'node:assert/strict';

const { default: handler } = await import('../api/index.js');

function response() {
  const headers = {};
  return {
    headers, statusCode: 200, body: null,
    setHeader(key, val) { headers[key.toLowerCase()] = val; return this; },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; },
    send(data) { this.body = data; return this; },
    redirect(code, target) { this.statusCode = code; this.body = target; return this; }
  };
}
test('serverless gateway exposes content-sync status', async () => {
  const res = response();
  await handler({ method:'GET', query: { route:'content-sync/status' } }, res);
  assert.equal(res.statusCode,200);
  assert.equal(res.body.status,true);
});
test('serverless gateway rejects writes and missing routes', async () => {
  const bad = response();
  await handler({ method:'POST', query: { route:'course' } },bad);
  assert.equal(bad.statusCode,405);
  const unknown = response();
  await handler({ method:'GET', query: { route:'unlisted/endpoint' } },unknown);
  assert.equal(unknown.statusCode,404);
});
test('serverless gateway rejects ambiguous and malformed routes', async () => {
  const res = response();
  await handler({ method:'GET', query: {route:'../bad'} },res);
  assert.equal(res.statusCode,400);
  const res2=response();
  await handler({ method:'GET', query: {route:'course',upload:'a.png'} },res2);
  assert.equal(res2.statusCode,400);
});
