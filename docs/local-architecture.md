# Local System Architecture — Pratyaksh Ayurveda Localhost Replica

**Platform:** Localhost Development Replica  
**Local Base URL:** `http://localhost:3001`  
**Database File:** `database.sqlite` (Native SQLite3 via `node:sqlite`)  
**Frontend Framework:** React 19 + React Router v7 + Vite 5 + Bootstrap 5.3  
**Backend Framework:** Express 5 on Node.js v26  
**Audit Date:** 2026-11-11  

---

## 1. Architectural Principles

The local replica is engineered to fulfill three strict design constraints:
1. **Zero External Production Dependencies:** All course hierarchies, test series, question items, faculty records, and user state are served locally from `database.sqlite`.
2. **Zero-Login Experience (`LOCAL_DEMO_MODE`):** Mandatory phone OTP, passwords, subscriptions, and session timeouts are eliminated. The entire educational platform is immediately accessible upon launching.
3. **High-Fidelity Behavioral Parity:** Response shapes, HTTP status codes, and user workflows mirror the production API, enabling existing frontend components to interact with the local backend seamlessly.

```mermaid
flowchart TD
    subgraph Browser ["Web Browser (Localhost:3001)"]
        SPA["React 19 Single Page App"]
        LMS["LMS Course & Lesson Player"]
        Exam["NTA AIAPGET Exam Engine"]
        Practice["MCQ Practice Drills"]
        Store["AppContext State & LocalStorage"]
    end

    subgraph Server ["Express 5 Local API Server"]
        Static["Static File Delivery (/assets, /upload, dist)"]
        Router["REST Endpoints (/api/*)"]
        Guard["MIME Guard & SPA Fallback Handler"]
    end

    subgraph Storage ["Persistent Storage Engine"]
        SQLite[("database.sqlite (WAL Mode)")]
        VideoCDN["Bunny.net Stream Embed (iframe.mediadelivery.net)"]
    end

    SPA -->|JSON API Calls| Router
    SPA -->|Load Media Streams| VideoCDN
    Router -->|Prepared SQL Statements| SQLite
    Static -->|Serve JS/CSS/Assets| SPA
    Guard --> Static
    SPA --> Store
```

---

## 2. SQLite Database Schema Specification

The database utilizes SQLite's Write-Ahead Logging (`WAL`) mode and `NORMAL` synchronous pragma for high-throughput concurrent reads and writes.

### 2.1 Academic Catalog Tables
- **`categories`** (`id`, `name`, `tab`, `detail`, `img`, `is_active`)
- **`courses`** (`id`, `category_id`, `category_name`, `name`, `detail`, `img`, `price`, `discount_price`, `is_active`, `rating`, `student_count`, `purchase_type`)
- **`subjects`** (`id`, `course_id`, `name`, `detail`, `icon`, `is_active`)
- **`modules`** (`id`, `subject_id`, `course_id`, `name`, `detail`, `img`, `is_demo`, `is_active`)
- **`chapters`** (`id`, `module_id`, `subject_id`, `course_id`, `name`, `description`, `faculty`, `img`, `order_num`, `is_active`)

### 2.2 Learning Resource Tables
- **`videos`** (`id`, `chapter_id`, `module_id`, `subject_id`, `course_id`, `title`, `duration`, `bunny_id`, `vimo_id`, `secure_embed_url`, `created_at`)
- **`notes`** (`id`, `chapter_id`, `module_id`, `subject_id`, `course_id`, `title`, `description`, `doc_path`, `created_at`)
- **`faculty`** (`id`, `name`, `qualification`, `specialization`, `designation`, `detail`, `img`)

### 2.3 Examination & Question Bank Tables
- **`test_series`** (`id`, `course_id`, `name`, `description`, `img`, `paper_count`, `is_active`)
- **`test_papers`** (`id`, `series_id`, `title`, `description`, `img`, `duration_minutes`, `per_q_marks`, `per_q_neg_marks`, `total_questions`, `total_marks`, `cutoff`, `is_active`)
- **`questions`** (`id`, `paper_id`, `subject_name`, `question_text`, `question_eng`, `option_a`, `option_b`, `option_c`, `option_d`, `correct_option`, `correct_opt_num`, `explanation`, `reference_samhita`, `code`, `q_type`)

### 2.4 User State & Interactive Persistence
- **`test_attempts`** (`id`, `student_id`, `paper_id`, `paper_title`, `started_at`, `completed_at`, `score`, `accuracy`, `correct_count`, `incorrect_count`, `unattempted_count`, `time_spent_seconds`, `answers_json`)
- **`student_progress`** (`id`, `student_id`, `lesson_id`, `course_id`, `completed`, `last_position_seconds`, `updated_at`)
- **`cart_items`** (`id`, `student_id`, `course_id`, `course_name`, `price`, `img`, `added_at`)
- **`inquiries`** (`id`, `name`, `email`, `phone`, `message`, `created_at`)

---

## 3. Implementation of `LOCAL_DEMO_MODE`

The production website requires mandatory phone verification and OTP tokens for student dashboards, enrolled courses, and exam papers.

In the local development replica:
1. **Auto-Loaded Learner Profile:** A default student profile is pre-initialized:
   ```json
   {
     "id": "demo_student_01",
     "name": "Dr. Demo Learner",
     "degree": "BAMS (Intern / AIAPGET Aspirant)",
     "targetExam": "AIAPGET 2026",
     "avatar": "/assets/website-assets/img/icon/icons8-male-user-96.png"
   }
   ```
2. **Direct Route Access:** Protected paths (`/dashboard`, `/exam-mode/:id`, `/chapter-details/:id`, `/cart`, `/checkout`, `/admin`) render directly without redirects or login modals.
3. **Local Evaluation:** Test submissions are evaluated directly on localhost using the question bank's answer keys:
   $$\text{Score} = (\text{Correct} \times 4) - (\text{Incorrect} \times 1)$$
   The generated scorecard, accuracy percentage, and commentary review are stored in `test_attempts` and persisted across browser sessions.

