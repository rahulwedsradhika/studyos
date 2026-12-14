# Pratyaksh Ayurveda — Fully Functional Localhost Replica

> **Production Website:** [https://pratyakshayurveda.in/](https://pratyakshayurveda.in/)  
> **Local Replica URL:** `http://localhost:3001` (Full-Stack Standalone) or `http://localhost:5173` (Vite Dev Server)

A reverse-engineered, local-first development replica of **Pratyaksh Ayurveda**, India's premier online coaching platform for AIAPGET and BAMS medical examinations.

This replica reproduces the visual design, typography, Sanskrit branding, public courses, LMS learning suite, mock exam simulator, and content management workflows with high visual and behavioral fidelity.

---

## 🚀 One-Command Quickstart

### Prerequisites
- Node.js v20+ (Tested on Node v26 with native `node:sqlite`)
- npm v10+

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Build & Start Full-Stack Server
```bash
npm run build
npm start
```
The server will initialize the SQLite database (`database.sqlite`), auto-seed authentic courses and question sets, and begin serving at:
👉 **[http://localhost:3001](http://localhost:3001)**

### Development Mode (with Vite HMR)
```bash
# Terminal 1: Start Backend API
npm run server

# Terminal 2: Start Vite Dev Server
npm run dev
```
Development frontend will be available at:
👉 **[http://localhost:5173](http://localhost:5173)**

---

## 🌟 Key Capabilities & Replicated Features

### 1. Zero-Login Local Experience (LOCAL_DEMO_MODE)
- All mandatory phone OTP, registration, password, and subscription gates are removed locally.
- Direct access is provided to all courses, modules, mock tests, and dashboards.
- A default "Dr. Demo Learner (AIAPGET Aspirant)" profile is pre-initialized, supporting progress persistence, quiz scores, and bag items.

### 2. High-Fidelity Design System
- **Sanskrit Branding:** Hero banner with Acharya Charaka's foundational shloka:
  ```
  तिष्ठत्युपरि युक्तिज्ञो द्रव्यज्ञानवतां सदा ||
  ```
- **6 Samhita Pillars:** विद्या (Vidya), वितर्क (Vitarka), विज्ञान (Vijnana), स्मृति (Smriti), तत्परता (Tatparata), and क्रिया (Kriya).
- **Brand Palette:** Saffron (`#f57105`), Deep Navy (`#181d1f`), and Neutral Slate with Noto Sans Devanagari and Roboto fonts.
- **Genuine Responsiveness:** Tested on 1440px desktop, 1024px laptop, 768px tablet, and 390px mobile viewports without horizontal overflow.

### 3. Comprehensive Academic LMS & Course Engine
- **Course Categories:** 4 Academic pathways (AIAPGET, BAMS I-III, Graduates, Practicing Vaidya).
- **19 Seeded Courses:** Including *Ayurdeeksha 3.0*, *Pragya Vitarka 2026*, and *ProfMaster*.
- **Subject & Chapter Tree:** Charaka Purvardha, Uttarardha, Sushruta Samhita, Dravyaguna, Rasashastra, Modern Medical Sciences.
- **Interactive Video Player:** Seek timeline, 10-second skip buttons, playback speed (0.75x to 2x), volume, fullscreen, and position memory.
- **Study Notes:** Downloadable PDF study guides and lecture transcripts.

### 4. Pragya Vitarka Mock Examination Simulator
- Real NTA AIAPGET examination simulator:
  - Active countdown timer with warning alert
  - Full Question Palette (1-120) with status indicators:
    - 🟩 **Answered**
    - 🟪 **Marked for Review**
    - 🟥 **Unanswered**
    - ⬜ **Not Visited**
  - **Save & Next**, **Mark for Review & Next**, **Clear Response**, and **Previous**
  - Instant local score evaluation: `(Correct × 4) - (Incorrect × 1)`
  - Detailed answersheet review with Chakrapani/Dalhana commentary citations!

### 5. Topic-Wise MCQ Practice Mode
- Practice questions with instant answer reveals (Correct in green, Incorrect in red).
- Classical Samhita references and memory mnemonics.
- Bookmark questions for rapid review in your personal dashboard.

### 6. Local Content Management (Admin CMS)
- Accessible at `/admin` without authentication.
- Create new courses with category and pricing tiers.
- Bulk-import question sets via JSON/CSV directly into the SQLite database.
- Review submitted inquiries.

---

## 🗺️ Complete Route Directory

| Route Path | Description |
|---|---|
| `/` | Homepage with hero, Sanskrit shloka, stats counters, 6 pillars, courses, toppers, and inquiry |
| `/about-us` | Institutional background, Varanasi origins, and teaching philosophy |
| `/vision` | Vision & mission statements |
| `/course-category` | 4 Academic track cards (AIAPGET, BAMS I-III, Graduates, Practicing Vaidya) |
| `/courses` | Complete course catalog with category filter pills and live search |
| `/courses/:id` | Course detail view with syllabus accordion and demo video preview |
| `/faculty` | 9 Faculty doctor profiles with BHU MD qualifications and specializations |
| `/results` | Hall of Fame with top AIAPGET rankers (AIR 4, 7, 11, etc.) and PDF download |
| `/students-review` | Student testimonials and review submission form |
| `/latest-news` | Aptopadesha blog listing |
| `/news-details` | Full blog reading view with recent articles sidebar |
| `/books` | Recommended classical texts and Samhita study editions |
| `/researches` | Published Ayurvedic clinical papers and research articles |
| `/contact-us` | Contact form saving inquiries to local SQLite database, Varanasi office info |
| `/privacy` | Complete official privacy policy declaration |
| `/terms` | Official terms and conditions agreement |
| `/cart` | Itemized shopping bag with tax calculation and discount coupon (`PRATYAKSH10`) |
| `/checkout` | Simulated local checkout and instant receipt invoice generation |
| `/dashboard` | Student LMS dashboard with enrolled courses, progress bars, and recent scores |
| `/subjects/:id` | Subject modules within an enrolled course |
| `/chapters/:id` | Chapters / Adhyayas under a subject |
| `/chapter-details/:id` | Full video lesson player with notes download and completion toggle |
| `/student-tests` | 31 Pragya Vitarka test series catalog |
| `/exam-mode/:id` | Live AIAPGET examination simulator with countdown timer and question palette |
| `/practice-mode` | Interactive topic-wise MCQ practice with instant commentary feedback |
| `/quiz-result` | Detailed score breakdown and question-by-question answersheet review |
| `/my-performance` | Study analytics, accuracy trends, and subject proficiency radar |
| `/admin` | Localhost Content Management System (CMS) and question importer |
| `/auth/login` | Demonstration screen explaining LOCAL_DEMO_MODE |

---

## 🧪 Automated Testing & Verification

The application includes an end-to-end browser test suite (`tests/e2e_verification.mjs`) testing all 24 required operational checks:

```bash
node tests/e2e_verification.mjs
```

### Verification Results Summary
```
[PASSED] 1. Homepage loads successfully
[PASSED] 2. Navigation menus function
[PASSED] 3. Mobile menu functions and responsiveness
[PASSED] 4. All implemented routes open directly
[PASSED] 5. Refreshing a nested route works without 404
[PASSED] 6. No authentication required on protected routes
[PASSED] 7. Course listings load from database
[PASSED] 8. Course details open with syllabus modules
[PASSED] 9. Subject and chapter lesson navigation works
[PASSED] 10. Video playback controls interactable
[PASSED] 11. Search query returns matching courses
[PASSED] 12. MCQ Practice answers reveal feedback
[PASSED] 13. Mock-test countdown timer runs
[PASSED] 14. Test submission evaluates results
[PASSED] 15. Progress state persists in local storage
[PASSED] 16. Question bookmarking persists
[PASSED] 17. Blog & news detail render cleanly
[PASSED] 18. Contact inquiry validates and saves to SQLite
[PASSED] 19. Shopping bag and checkout operate cleanly
[PASSED] 20. Brand logo and fonts render without missing source
[PASSED] 21. Responsive layout free of horizontal scrollbar
[PASSED] 22. No unauthorized production API calls occurred
[PASSED] 23. Clean browser console without crash errors
[PASSED] 24. Footer and Header links contain zero dead targets

Total: 24 | Passed: 24 | Failed: 0
```

---

## 📁 Technical Architecture & Project Structure

```
pratyakshayurveda/
├── public/
│   ├── assets/
│   │   ├── website-assets/     # Recovered stylesheets, fonts, icons, logos
│   │   ├── upload/             # Recovered course images, doctor photos
│   │   ├── documents/          # Sample study notes (PDF)
│   │   └── videos/             # Local video assets
│   └── favicon.png
├── server/
│   ├── db.js                   # SQLite database initialization & auto-seeding
│   └── index.js                # Express API server & SPA routing fallback
├── src/
│   ├── components/             # Reusable UI (Header, Footer, VideoPlayer, CourseCard, Toast)
│   ├── context/                # AppContext (LOCAL_DEMO_MODE, Cart, Bookmarks, Enrolled)
│   ├── pages/                  # 22 Complete page implementations
│   ├── App.jsx                 # Routing configuration & ScrollToTop
│   ├── index.css               # Brand styles, Devanagari typography, variables
│   └── main.jsx                # Application root entry
├── tests/
│   └── e2e_verification.mjs    # Puppeteer automated 24-point E2E test suite
├── docs/
│   ├── site-inventory.md       # Complete website discovery & route inventory
│   ├── architecture.md         # Full-stack architecture & data flow
│   ├── feature-parity.md       # Feature parity matrix vs production
│   ├── missing-assets.md       # Protected assets & compliance audit
│   ├── test-results.md         # Detailed test execution report
│   └── local-content-import.md # Content management & question import guide
├── database.sqlite             # Local SQLite database
├── vite.config.js              # Vite bundler & API proxy configuration
└── package.json                # Project dependencies and scripts
```

---

## ⚖️ Ethics & Compliance Declaration
- All reverse-engineering was performed non-disruptively through public inspection and legitimate API observation.
- No production access controls, DRM mechanisms, or payment systems were modified or bypassed.
- Protected assets (DRM video streams, live student test papers) are substituted with high-quality authentic demo data and local import tools.

