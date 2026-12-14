# Source Data Architecture & Backend Audit — Pratyaksh Ayurveda

**Audit Date:** 2026-11-11  
**Investigated Platforms:**  
- Production Frontend: `https://pratyakshayurveda.in/` (Angular 15/16 Single Page Application)
- Production API Backend: `https://portal.pratyakshayurveda.in/api/` (Node.js / Express REST API)
- Primary Database: MongoDB Atlas (Mongoose ODM using 24-character hex ObjectIDs)
- Video Storage & Streaming CDN: Bunny.net Stream (`iframe.mediadelivery.net`, Library ID `330113`)
- Static Files / Image Server: Express static file store (`https://portal.pratyakshayurveda.in/upload/`)

---

## 1. Real Source Systems Overview

An in-depth analysis of the production Angular bundles (`main.js`, `454.js`, `25.js`) and live network responses was conducted to determine the underlying architecture of Pratyaksh Ayurveda.

```mermaid
flowchart TD
    Client["Client Browser (Angular SPA)"]
    API["Portal API (Express 4 on Node.js)"]
    Mongo[("MongoDB Database Cluster")]
    Bunny["Bunny.net Video Stream CDN (Library 330113)"]
    Uploads["Upload File Storage (/upload/*)"]

    Client -->|REST Requests (JSON)| API
    API -->|Mongoose Queries| Mongo
    API -->|Serve Static Thumbnails| Uploads
    Client -->|Embed Iframe Stream| Bunny
```

### 1.1 Backend Stack
- **Web Framework:** Express.js on Node.js.
- **Database:** MongoDB with Mongoose ODM.
  - Document IDs are 24-character hexadecimal MongoDB ObjectIDs (e.g., `69f30ebda08eda4f22febd85`).
  - Standard Mongoose timestamp fields: `createdAt`, `updatedAt`, `__v`.
- **Media Delivery:** Video streams are outsourced to **Bunny.net Stream CDN**. No raw video MP4 files are hosted directly on the application server. The application server only stores the metadata (`bunnyID`, `duration`, `title`, `chapterID`).
- **File Uploads:** Local directory `upload/` exposed at `https://portal.pratyakshayurveda.in/upload/` containing course thumbnails, topper images, and PDF notes.

---

## 2. Entity Relational Mapping

The database follows a clean normalized relational structure modeled in MongoDB collections:

```mermaid
erDiagram
    CATEGORIES ||--o{ COURSES : contains
    COURSES ||--o{ SUBJECTS : divides_into
    SUBJECTS ||--o{ MODULES : groups
    MODULES ||--o{ CHAPTERS : breaks_down
    CHAPTERS ||--o{ VIDEOS : streams
    CHAPTERS ||--o{ NOTES : attaches
    COURSES ||--o{ TEST_SERIES : links
    TEST_SERIES ||--o{ TEST_PAPERS : packages
    TEST_PAPERS ||--o{ QUESTIONS : contains
```

### 2.1 Course Hierarchy
1. **`Category`** (`category_active.json`): Top-level tracks (AIAPGET, BAMS I–III, Graduates, Practicing Vaidya).
2. **`Course`** (`course.json`): Official course offerings (19 courses identified).
3. **`Subject`** (`subject.json`): Core medical subjects per course (91 subjects across all courses).
4. **`Sub-Subject / Module`** (`sub-subject.json`): Sectional modules (510 modules).
5. **`Chapter`** (`chapter.json`): Individual adhyayas or class sessions (5,427 chapters).

### 2.2 Learning Assets
1. **`Video`** (`video.json`):
   - Belongs to a Chapter.
   - Points to Bunny.net Stream via `bunnyID`.
   - Embed URL: `https://iframe.mediadelivery.net/embed/330113/${bunnyID}?autoplay=false`.
2. **`Notes`** (`notes.json`):
   - Belongs to a Chapter.
   - Contains relative path `docPath` pointing to PDF documents on the upload server.

### 2.3 Examination Assets
1. **`TestSeries`** (`test-series.json`): 31 test series packages.
2. **`TestPaper`** (`test-paper.json`): 464 test papers with durations, total marks, and scoring rules.
3. **`Question`** (`question.json`): 21,013 authentic questions containing bilingual Hindi/English questions, 4 options, correct answer keys, and Samhita solution citations.

---

## 3. Data Integrity & Inaccessible Assets Audit

| Data Entity | Production Source State | Recovery Methodology | Verification Result |
|---|---|---|---|
| **Categories** | 4 Active records | Fetched from `/api/category/active` | **100% Extracted** |
| **Courses** | 19 Active records | Fetched from `/api/course` | **100% Extracted** |
| **Subjects** | 91 Active records | Traversed via `/api/subject/course/:id` | **100% Extracted** |
| **Modules (Sub-Subjects)** | 510 Active records | Traversed via `/api/sub-subject/chapter/active/:id` | **100% Extracted** |
| **Chapters** | 5,427 Active records | Extracted from `chapterID` array in modules | **100% Extracted** |
| **Videos (Metadata)** | Bunny.net Video IDs | Crawled via `/api/video/chapter/:id` | **Extracted into local database** |
| **Video Playback** | Bunny.net Stream CDN | Embedded iframe player using authentic `bunnyID` | **Functional in browser** |
| **Study Notes (PDFs)** | PDF documents | Crawled via `/api/notes/chapter/:id` | **Extracted metadata & download links** |
| **Test Series** | 31 Series | Fetched from `/api/test-series` | **100% Extracted** |
| **Test Papers** | 464 Unique papers | Mapped from `test-series.json` | **100% Extracted (464/464)** |
| **Questions** | 21,013 Unique questions | Harvested via `/api/test-paper/student/:id` | **100% Extracted (21,013/21,013)** |
| **Faculty Records** | 9 Doctors | Fetched from `/api/faculty` | **100% Extracted** |
| **Testimonials & Reviews**| Rankers & Reviews | Extracted from Angular bundles & results PDFs | **100% Extracted** |

---

## 4. Architectural Transformation for Local Independence

To achieve genuine zero-dependency local operation:
1. **Native SQLite Engine (`node:sqlite`):** Replaces MongoDB Atlas. Tables are indexed on `id`, `course_id`, `subject_id`, `chapter_id`, and `paper_id` for instant query performance.
2. **No-Login Experience (`LOCAL_DEMO_MODE`):** Replaces the production OTP / JWT authentication system with an auto-loaded local learner profile (`Dr. Demo Learner`).
3. **Consistent Response Shapes:** Local Express endpoints match the exact JSON envelope (`{ status: true, message: "...", data: ... }`) expected by the frontend.

