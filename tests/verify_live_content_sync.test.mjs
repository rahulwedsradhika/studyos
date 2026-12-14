import test from 'node:test';
import assert from 'node:assert/strict';
import { createStudentLiveMiddleware } from '../server/liveStudentContent.js';
import { createLiveUploadMiddleware } from '../server/liveStudentImages.js';

function makeResponse() {
  const headers = {};
  return {
    headers,
    statusCode: 200,
    body: null,
    setHeader(key, value) { headers[key.toLowerCase()] = value; return this; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
    send(value) { this.body = value; return this; }
  };
}
function fakeFetch(routes, requests) {
  return async (url, options) => {
    const key = new URL(url).pathname;
    requests.push({ key, method: options?.method, headers: options?.headers });
    const item = routes[key];
    if (!item) return new Response('Not Found', { status: 404 });
    if (item.status && item.status !== 200) return new Response('', { status: item.status });
    return new Response(JSON.stringify({ status: true, data: item }), {
      status: 200,
      headers: { 'content-type': 'application/json' }
    });
  };
}
async function request(middleware, path) {
  const res = makeResponse();
  let next = false;
  await middleware({ method: 'GET', path }, res, () => { next = true; });
  return { res, next };
}

test('live content: newly published course and embedded paper list are returned', async () => {
  process.env.PRATYAKSH_CONTENT_MODE = 'live-first';
  const calls = [];
  const server = createStudentLiveMiddleware({ fetchImpl: fakeFetch({
    '/api/course': [{ _id: 'course_2', name: 'Newly Published Course', img: 'upload/new.jpg' }],
    '/api/test-series': [{ _id: 'series_1', name: 'New Series', paperID: [
      { _id: 'paper_2', title: 'New Paper', totalQuestions: 20 }
    ] }]
  }, calls) });
  const courses = await request(server, '/api/course');
  assert.equal(courses.res.headers['x-content-source'], 'production-live');
  assert.equal(courses.res.body.data[0]._id, 'course_2');
  const series = await request(server, '/api/student/myTestSeries');
  assert.equal(series.res.body.data[0].paperCount, 1);
  const papers = await request(server, '/api/student/myPaper/series_1');
  assert.equal(papers.res.body.data[0]._id, 'paper_2');
  assert.equal(papers.res.body.data[0].totalQuestions, 20);
  const callsBefore = calls.length;
  await request(server, '/api/course');
  assert.equal(calls.length, callsBefore, 'public catalog cached for short TTL');
});

test('live content: chapter hierarchy maps module.chapterID to existing UI chapters', async () => {
  process.env.PRATYAKSH_CONTENT_MODE = 'live-first';
  const server = createStudentLiveMiddleware({ fetchImpl: fakeFetch({
    '/api/sub-subject/chapter/active/subject123': [{
      _id: 'module01', name: 'Sutra Sthana',
      chapterID: [{ _id: 'newchapter01', name: 'New Lesson', img: 'upload/new_chapter.png' }]
    }],
    '/api/video/chapter/newchapter01': [{ _id: 'newvideo01', title: 'Just Uploaded', bunnyID: '11111111-1111-4111-8111-111111111111' }],
    '/api/notes/chapter/newchapter01': [{ _id: 'newnote01', title: 'Lecture PDF', docPath: 'upload/new.pdf' }],
    '/api/chapter/newchapter01': { _id: 'newchapter01', name: 'New Lesson' }
  }, []) });
  const modules = await request(server, '/api/student/myChapters/subject/subject123');
  assert.equal(modules.res.body.data[0].chapters[0]._id, 'newchapter01');
  const chapter = await request(server, '/api/student/chapter-details/newchapter01');
  assert.equal(chapter.res.body.data.videos[0].title, 'Just Uploaded');
  assert.equal(chapter.res.body.data.notes[0].docUrl, '/upload/new.pdf');
  assert.equal(chapter.res.body.data.videos[0].bunnyID, '11111111-1111-4111-8111-111111111111');
});

test('content missing from production never substitutes an unrelated video', async () => {
  process.env.PRATYAKSH_CONTENT_MODE = 'live-first';
  const server = createStudentLiveMiddleware({ fetchImpl: fakeFetch({
    '/api/chapter/newchapter02': { _id: 'newchapter02', name: 'Empty Chapter' },
    '/api/video/chapter/newchapter02': [],
    '/api/notes/chapter/newchapter02': []
  }, []) });
  const result = await request(server, '/api/student/chapter-details/newchapter02');
  assert.equal(result.res.body.data.videos.length, 0);
  assert.equal(result.res.body.data.notes.length, 0);
});

test('authorized upstream denial is not silently replaced by local snapshot', async () => {
  process.env.PRATYAKSH_CONTENT_MODE = 'live-first';
  delete process.env.PRATYAKSH_CONTENT_SNAPSHOT_ON_AUTH_DENIAL;
  const server = createStudentLiveMiddleware({
    fetchImpl: async () => new Response('', { status: 403 })
  });
  const result = await request(server, '/api/video/chapter/abc123');
  assert.equal(result.res.statusCode, 403);
  assert.equal(result.next, false);
});

test('live-first falls back explicitly, live-only fails closed, local skips', async () => {
  const fail = async () => { throw new Error('offline'); };
  process.env.PRATYAKSH_CONTENT_MODE = 'live-first';
  const development = createStudentLiveMiddleware({ fetchImpl: fail });
  const local = await request(development, '/api/course');
  assert.equal(local.next, true);
  assert.equal(local.res.headers['x-content-source'], 'local-snapshot');
  process.env.PRATYAKSH_CONTENT_MODE = 'live-only';
  const prod = createStudentLiveMiddleware({ fetchImpl: fail });
  const result = await request(prod, '/api/course');
  assert.equal(result.res.statusCode, 503);
  assert.equal(result.next, false);
  process.env.PRATYAKSH_CONTENT_MODE = 'local';
  const localOnly = await request(createStudentLiveMiddleware({ fetchImpl: fail }), '/api/course');
  assert.equal(localOnly.next, true);
});

test('upload: fetch public image live without local snapshot and reject private content', async () => {
  process.env.PRATYAKSH_CONTENT_MODE = 'live-first';
  let requests = 0;
  const images = createLiveUploadMiddleware({ fetchImpl: async url => {
    assert.equal(new URL(url).host, 'portal.pratyakshayurveda.in');
    requests++;
    return new Response(new Uint8Array([137,80,78,71]), {
      status: 200, headers: { 'content-type': 'image/png' }
    });
  } });
  const result = await request(images, '/new_banner.png');
  assert.equal(requests, 1);
  assert.equal(result.res.headers['x-content-source'], 'production-live');
  assert.equal(result.res.statusCode, 200);
  const forbidden = createLiveUploadMiddleware({ fetchImpl: async () => new Response('', { status: 403 }) });
  const denial = await request(forbidden, '/protected_image.png');
  assert.equal(denial.res.statusCode, 403);
  assert.equal(denial.next, false);
});
