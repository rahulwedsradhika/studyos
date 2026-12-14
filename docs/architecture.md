# Pratyaksh Ayurveda — Local Application Architecture

## 1. Overview & System Design

The Pratyaksh Ayurveda local replica is architected as an autonomous, full-stack, local-first web application designed to run completely offline on localhost without dependencies on the production backend.

```
+-------------------------------------------------------------------------+
|                              WEB CLIENT                                 |
|   React 19 + Vite 5 + React Router 7 + Bootstrap 5 + FontAwesome 6       |
|                                                                         |
|  [Header & Nav]       [Marketing Pages]         [Learner LMS Suite]     |
|  - Logo & Brand       - Hero with Sanskrit      - Student Dashboard     |
|  - Academic Dropdowns - 6 Samhita Pillars       - Subject/Chapter Tree  |
|  - Bag / Cart Badge   - Toppers & Hall of Fame  - HTML5 Video Player    |
|  - Demo Learner Badge - Faculty Directory (9)   - Pragya Mock Engine    |
|  - Search Bar         - Aptopadesha Blog        - MCQ Practice Engine   |
+-------------------------------------------------------------------------+
                                    |
                         REST API Requests (/api/*)
                                    |
                                    v
+-------------------------------------------------------------------------+
|                         EXPRESS LOCAL SERVER                            |
|                            (Node.js v26)                                |
|                                                                         |
|  - API Router (/api/course, /api/test-series, /api/test-paper, etc.)    |
|  - Static Asset Delivery (/assets/*, /upload/*)                         |
|  - SPA History Fallback (routes wildcard to dist/index.html)            |
|  - Local Demo Auth Handler (LOCAL_DEMO_MODE)                            |
+-------------------------------------------------------------------------+
                                    |
                          Direct Embedded SQL
                                    |
                                    v
+-------------------------------------------------------------------------+
|                           SQLITE DATABASE                               |
|                        (node:sqlite built-in)                           |
|                                                                         |
|  - categories (4 active tracks)     - test_series (31 series)           |
|  - courses (19 full courses)        - test_papers (real papers)         |
|  - subjects (Purvardha, etc.)       - questions (authentic MCQs)        |
|  - chapters (Sutra, Nidana, etc.)   - test_attempts (scores & reviews)  |
|  - lessons (video & notes)          - cart_items & inquiries            |
|  - faculty (9 BHU MD scholars)      - testimonials & blogs              |
+-------------------------------------------------------------------------+
```

---

## 2. Frontend Architecture

### 2.1 Technology Choices
- **UI Framework:** React 19 (Functional components with Hooks)
- **Routing Engine:** React Router DOM v7 (HTML5 browser routing with full refresh support)
- **Styling Architecture:**
  - Original Pratyaksh Ayurveda CSS stylesheets (`bootstrap.min.css`, `style.css`)
  - Modern utility classes, CSS variables, and Devanagari typography rules (`index.css`)
- **State Management:**
  - React Context (`AppContext.jsx`): Manages `LOCAL_DEMO_MODE`, active learner profile, cart bag items, bookmarked questions, enrolled courses, and global toast feedback.
  - Browser LocalStorage: Persists student progress, completed lessons, video timestamps, and bookmarks across restarts.

### 2.2 Component Hierarchy
- `App.jsx`: Master route definitions and scroll-to-top behavior
- `components/Header.jsx`: Top notice bar, vector SVG branding, category navigation, search bar, cart bag counter, local admin shortcut, and responsive mobile offcanvas drawer.
- `components/Footer.jsx`: Sanskrit motto `तिष्ठत्युपरि युक्तिज्ञो द्रव्यज्ञानवतां सदा ||`, academic links, institutional directory, Varanasi contact info, and floating WhatsApp helpdesk.
- `components/CourseCard.jsx`: Reusable course presentation card with ratings, student count, category badge, pricing, and enrollment triggers.
- `components/VideoPlayer.jsx`: Full-featured HTML5 video player with timeline scrubber, 10-second skip forward/backward, playback speed selector (0.75x - 2.0x), volume controls, fullscreen, and position memory.
- `components/Toast.jsx`: Lightweight feedback notification banner for cart additions, bookmarking, and contact form submissions.

---

## 3. Backend & Persistence Architecture

### 3.1 Server Engine
- **Framework:** Express 5 (`server/index.js`)
- **Port:** `3001` (proxied by Vite during development, or served directly in production)
- **Static Asset Serving:** Express static middleware for `public/assets/` and `public/assets/upload/`.
- **SPA Wildcard Routing:** Automatically returns `dist/index.html` for any client-side route, eliminating the nginx 404 issue observed on the production site.

### 3.2 Database Engine (`node:sqlite`)
- Uses Node.js native `node:sqlite` (`DatabaseSync`), requiring zero C++ build dependencies, Python build tools, or `node-gyp`.
- **Database File:** `database.sqlite` (located in project root).
- **Initialization & Auto-Seeding:**
  - Automatically loads on server boot (`server/db.js`).
  - Populates authentic recovered data from `temp_discovery/api_data/`:
    - 4 Course Categories
    - 19 Full Courses
    - 9 Faculty Doctors
    - 31 Test Series
    - Authentic Ayurveda MCQs with Samhita citations and commentary explanations.

---

## 4. Security & Isolation Model

1. **Strict Localhost Binding:** The server runs on loopback addresses (`127.0.0.1` / `localhost`).
2. **Zero Production Network Leakage:** All course content, mock exams, submissions, and inquiries are stored and calculated strictly within local SQLite.
3. **No External Credentials:** All authentication barriers have been removed; no API keys, Firebase credentials, or production tokens are required or used.

