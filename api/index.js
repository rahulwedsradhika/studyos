import { createStudentLiveMiddleware } from '../server/liveStudentContent.js';
import { createLiveUploadMiddleware } from '../server/liveStudentImages.js';
import { createLivePaperHandlers, matchPaperRoute, isExamSubmissionRoute } from '../server/liveTestPaper.js';

const liveContent = createStudentLiveMiddleware();
const liveUpload = createLiveUploadMiddleware();
const livePaper = createLivePaperHandlers();

function cleanRoute(value) {
  const raw = Array.isArray(value) ? value.join('/') : value;
  if (typeof raw !== 'string' || !raw || raw.length > 500) return null;
  if (raw.includes('\\') || raw.includes('..') || raw.startsWith('/') ||
      /[?#\x00-\x1F]/.test(raw)) return null;
  return raw;
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  // vercel.json rewrites preserve the original requested path in a query parameter.
  const apiRoute = cleanRoute(req.query?.route);
  const uploadRoute = cleanRoute(req.query?.upload);

  // Preview submissions are evaluated ephemerally against the authentic test key.
  // They do not write production student accounts or results.
  if (req.method === 'POST' && apiRoute && !uploadRoute && isExamSubmissionRoute(apiRoute)) {
    return livePaper.submit(req, res);
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ status: false, message: 'This preview API supports read-only content and temporary exam evaluation only.' });
  }

  if (apiRoute && !uploadRoute) {
    const paperRoute = matchPaperRoute(apiRoute);
    if (paperRoute) return livePaper.getPaper(req, res, paperRoute);
    const request = { method: req.method, path: '/api/' + apiRoute };
    let delegated = false;
    await liveContent(request, res, () => { delegated = true; });
    if (!delegated) return;

    // The serverless deployment has no local SQLite snapshot.
    return res.status(404).json({
      status: false,
      message: 'This endpoint is not yet supported by the read-only preview API.',
      source: 'preview-api'
    });
  }

  if (uploadRoute && !apiRoute) {
    const request = { method: req.method, path: '/' + uploadRoute };
    let delegated = false;
    await liveUpload(request, res, () => { delegated = true; });
    if (!delegated) return;

    // When a public source asset is temporarily offline, retain the known
    // static snapshot path if the deployment included it.
    return res.redirect(307, '/assets/upload/' + uploadRoute.split('/').map(encodeURIComponent).join('/'));
  }

  return res.status(400).json({
    status: false,
    message: 'Invalid API request.',
    source: 'preview-api'
  });
}
