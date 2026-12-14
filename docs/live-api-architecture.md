# Live API Architecture & Proxy Integration

## Overview
The Pratyaksh Ayurveda localhost platform connects directly with owner-authorized production learning services (`portal.pratyakshayurveda.in`) through an integrated Express 5 proxy layer operating at `http://localhost:3001` and forwarded by the Vite development server at `http://127.0.0.1:5173`.

This architecture guarantees that students and developers experience authentic production curriculum, verified questions, full video lectures, and PDF commentary notes without mutating production student accounts or requiring credentials or payments.

```mermaid
flowchart LR
    Client["React Frontend (127.0.0.1:5173)"]
    Proxy["Local Backend Proxy (127.0.0.1:3001)"]
    DB["Local SQLite DB (database.sqlite)"]
    LiveAPI["Live Production API (portal.pratyakshayurveda.in)"]
    CDN["Bunny.net Stream CDN (mediadelivery.net/330113)"]

    Client -->|/api/* & /upload/*| Proxy
    Proxy -->|Cached Assets & Seed Data| DB
    Proxy -->|Proxy Live Questions & Chapters| LiveAPI
    Client -->|Direct Stream Embeds| CDN
```

---

## Endpoint Mapping & Routing

| Local Endpoint | Live Production Target | Payload Transformation | Ephemeral Behavior |
| :--- | :--- | :--- | :--- |
| `GET /api/student/mySubjects/course/:id` | SQLite / Discovered Hierarchy | Enriched with authentic subject banners, chapter counts (e.g. 85 Chapters for Purvardha), and 201-day expiry badge. | Read-only |
| `GET /api/student/myChapters/subject/:id` | Discovered Modules & Sthanas | Grouped into authentic Sthana sections (`Sutra Sthana`, `Vimana Sthana`, `Nidana Sthana`, `DEMO for Guest Students`) with 6-card grid metadata. | Read-only |
| `GET /api/student/chapter-details/:subId/:id` | `https://portal.pratyakshayurveda.in/api/chapter/:id` | Proxies live chapter metadata including Dr. Rahul Parihar faculty attribution, video lessons playlist, PDF notes, and authentic `practiceTestList`. | Read-only |
| `GET /api/student/quiz-practice/:paperId` | `https://portal.pratyakshayurveda.in/api/test-paper/student/:paperId` | Fetches authentic bilingual questions, options A-D, instant answer key, and classical commentary reference (`Cha. Su.1/ 64`). | Read-only |
| `GET /api/test-paper/student/:paperId` | `https://portal.pratyakshayurveda.in/api/test-paper/student/:paperId` | Proxies exact question bank per test paper (50 questions for Basics, 20 questions for Advanced, 30 tests for Score Boosting Round). | Read-only |
| `POST /api/test-response/student/startend` | Handled Ephemerally in Node | Evaluates score, accuracy, correct/incorrect counts in an in-memory Map (`inMemoryAttempts`). **Zero SQLite inserts, zero remote production mutations**. | In-Memory Ephemeral |
| `GET /upload/*` | `https://portal.pratyakshayurveda.in/upload/*` | Checks local cache in `public/assets/upload/`. If absent, downloads on-the-fly and saves locally. | Persistent Local Cache |

