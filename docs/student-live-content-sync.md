# Student V2: Live content integration (preview only)

Branch: feature/student-live-content-sync, based on feature/student-v2-redesign.

## Implemented

The new read-only, live-first Express middleware serves current curriculum metadata:

- Categories and courses: /api/category/active, /api/course, /api/course/active
- Course details and subjects: /api/course/:id, /api/student/mySubjects/course/:id
- Modules/chapters: /api/student/myChapters/subject/:id
- Classroom metadata, new lectures, notes: /api/student/chapter-details/:id, /api/video/chapter/:id, /api/notes/chapter/:id, /api/lessons/chapter/:id
- Test series and constituent papers: /api/student/myTestSeries, /api/student/myPaper/:seriesId
- Public artwork and PDFs: /upload/*, origin-first without writing to an ephemeral deployment filesystem.

Source defaults to https://portal.pratyakshayurveda.in/api/. Only allowlisted GET routes are requested. This adapter does not forward student cookies, private access tokens, admin tokens, or Bunny credentials. The existing video player and exam question endpoint remain unchanged.

## Server environment configuration

PRATYAKSH_CONTENT_MODE=live-first
PRATYAKSH_CONTENT_API_BASE=https://portal.pratyakshayurveda.in/api/

Modes:

- live-first: on upstream network/format failures, pass through to local SQLite snapshot and mark response stale; suitable for local development.
- live-only: return explicit 503 on unavailable upstream, or 401/403 on upstream authorization denial; recommended for production candidate.
- local: skip the live adapter.

When NODE_ENV=production, default is live-only; otherwise default is live-first. Environment variables override the defaults.

Public catalogs are cached in memory for approximately 90 seconds. Images and PDFs use a 300-second browser cache. Lecture metadata and notes lists are retrieved as requested. X-Content-Source identifies production-live or local-snapshot, and X-Content-Stale is sent for local fallback. GET /api/content-sync/status provides read-only mode and last-fetch timestamps.

## Production blockers

1. Source API contracts have not been verified against live authenticated data in this session. Validate all routes, payload shapes, publication states, and authorization requirements before launch.
2. This middleware does not implement student authentication, course enrollments, or entitlement checks. A 401/403 from production is returned as a denial; do not bypass it.
3. Ensure you have rights to read and distribute the original academic content.
4. The existing app still initializes a local SQLite database. Multiuser student profiles, attempts and progress require authenticated persistent storage; the in-memory exam attempt implementation is not production-ready.
5. Existing legacy SQLite fallback handlers still contain artificial counts and unrelated media fallbacks. These are bypassed when live access succeeds but need cleanup before public production use.
6. The admin gateway is unrelated to the live student middleware; never expose admin credentials to the client.
7. Production must route /api/* and /upload/* to the Node backend. Vite's development proxy does not exist in a static-only Vercel deployment.
8. Only publicly accessible upload images and PDFs are supported by the image handler. Protected documents need authorized access and private cache controls.
9. To show only published/enrolled material, integrate upstream publishing and enrollment permissions rather than using unfiltered list data.

## Verification (not executed in this ChatGPT session)

Run:
- npm install
- npm run test:content-sync
- npm run build
- npm run server
- In a separate terminal, npm run dev

Inspect:
- http://127.0.0.1:3001/api/content-sync/status
- http://127.0.0.1:3001/api/course
- http://127.0.0.1:3001/api/student/myTestSeries
- http://127.0.0.1:3001/api/student/mySubjects/course/<real-course-id>
- http://127.0.0.1:3001/api/student/myChapters/subject/<real-subject-id>
- http://127.0.0.1:3001/api/student/chapter-details/<real-chapter-id>

Confirm the X-Content-Source: production-live header. Check live artwork, correct video IDs, PDF links, and question-to-paper mappings.

Controlled publishing test: authorized owner publishes a temporary course/lecture/paper and image; verify the new content appears in its proper hierarchy after cache TTL. Unpublish it and verify removal. Test unauthorized requests, fail-closed behavior, and at least three complete learning journeys.

Do not merge to main or deploy to production until authenticated integration, multiuser storage, security and browser tests pass.
