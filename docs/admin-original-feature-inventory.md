# Admin Original Feature Inventory — Pratyaksh Ayurveda

**Target Production Administration Suite:** `https://pratyakshayurveda.in/#/admin`  
**Production Backend Base URL:** `https://portal.pratyakshayurveda.in/api/`  
**Discovered Angular Admin Chunk:** `temp_discovery/bundles/25.js` (Chunk ID `25`, 3.2 MB) & `main.js` (Module `1463`, `1905`, `2340`)  
**Audit Date:** 2026-11-12  

---

## 1. Executive Summary

A comprehensive reverse-engineering audit was performed against the production Angular administration bundles of Pratyaksh Ayurveda (`main.js` and `25.js`). The audit decompiled and mapped all administrative components, form controls, navigation groups, and backend communication mechanisms.

The genuine administrative suite comprises **47 client-side hash routes** organized across **8 primary administrative domains**.

---

## 2. Discovered Navigation Domains & Form Inventories

### 2.1 Course & Curriculum Management
- **Routes:**
  - `#/admin/view-course` (Component `ol`): Comprehensive table of all academic courses with banners, category tags, scholar counts, pricing, and actions.
  - `#/admin/add-course` & `#/admin/add-course/:id` (Component `Lo`): Reactive form managing course title, category ID, course description, price, discount price, banner image upload, and activation status.
  - `#/admin/add-category` (Component `Fo`): Category creation and tab configuration (AIAPGET, BAMS I-III, Graduates, Practicing Vaidya).
- **Form Controls in `Lo` (`add-course`):**
  - `name`: Text input (Validators: required)
  - `categoryID`: Single-select dropdown populated from `GET /api/category/active`
  - `detail`: Textarea for comprehensive syllabus overview
  - `price`: Numeric currency input
  - `discount`: Numeric discounted price
  - `photo`: File input for course banner image (`POST /api/upload`)
  - `isActive`: Boolean/integer status flag

### 2.2 Subject & Sub-Subject (Module) Architecture
- **Routes:**
  - `#/admin/view-subject` (Component `_o`): Subject catalog grouped by parent course.
  - `#/admin/add-subject` & `#/admin/add-subject/:id` (Component `jn`): Creates and links subjects to courses.
  - `#/admin/view-sub-subject` (Component `ih`): Lists sub-subjects (e.g. Sutra Sthana, Nidana Sthana, Vimana Sthana).
  - `#/admin/add-sub-subject` & `#/admin/add-sub-subject/:id` (Component `Ic`): Creates module containers and manages chapter ordering (`sub-subject/chapter-order`).
- **Form Controls in `jn` / `Ic`:**
  - `name`: Subject or module title
  - `courseID`: Multi-course or single-course association
  - `detail`: Classical Samhita description
  - `photo`: Subject thumbnail
  - `plan`: Associated subscription plan IDs

### 2.3 Chapter Bank & Video/Notes CMS
- **Routes:**
  - `#/admin/create-chapter` & `#/admin/add-chapter` (Component `Uc` / `r_`): Form to create individual chapter items.
  - `#/admin/view-chapter-bank` (Component `qn`): Searchable data table of all 5,427 chapters.
- **Form Controls in `Uc`:**
  - `title` / `name`: Chapter name (e.g. "Charaka Sutra 1")
  - `subSubjectID`: Parent module selector
  - `faculty`: Instructor name (e.g. "Dr. Rahul Parihar")
  - `duration`: Stated runtime (e.g. "45 Min")
  - `bunnyID`: Unique Bunny.net CDN video stream identifier (Library ID `330113`)
  - `notesUrl`: Path to lecture notes PDF

### 2.4 Question Bank & Practice Test Papers
- **Routes:**
  - `#/admin/question-bank` (Component `u_`): Individual MCQ creation form and bulk question ingestion.
  - `#/admin/view-question-bank` (Component `Ek`): Paginated data table with real-time keyword search, subject filtering, and commentary references.
  - `#/admin/practice-test-paper` (Component `aa`): Practice test paper builder.
  - `#/admin/view-practice-test-paper` (Component `Jk`): Listing of all practice test papers.
- **Data Structure (`u_`):**
  - Bilingual question text (`hindi` and `eng`)
  - 4 bilingual options (`opt1`, `opt2`, `opt3`, `opt4`)
  - Numerical correct option (`1`, `2`, `3`, `4`)
  - Detailed explanation (`solution.data`)
  - Samhita reference code (`code` / `reference`)

### 2.5 Test Series & Mock Exam Suite
- **Routes:**
  - `#/admin/test-series` (Component `Ub`): Test series creation form.
  - `#/admin/view-test-series` (Component `L_`): Catalog of 31 test series packages.
  - `#/admin/test-series-list` & `#/admin/test-series-list/:id` (Component `Z_`): Individual test papers within a series (e.g. Pragya Vitarka 2027 Score Boosting Round with 30 micro tests).
- **Controls in `Ub`:**
  - `name`: Series title
  - `desc`: Syllabus subtitle
  - `photo`: Promotional package card image
  - `activeDate` / `deactiveDate`: Validity window
  - `plan`: Associated pricing tiers

### 2.6 Registered Student Roster & Course Assignment
- **Routes:**
  - `#/admin/registered-student` (Component `W`): Searchable table of registered student scholars.
  - `#/admin/view-student/:id` (Component `ve`): Detailed student profile.
  - `#/admin/assign-subject/:id` (`_w`): Grant subject access.
  - `#/admin/assign-test-series/:id` (`bo`): Grant test series access.
  - `#/admin/assign-full-course/:id` (`AppStudentEnroll`): Grant full course package.

### 2.7 Faculty CMS & Notifications
- **Routes:**
  - `#/admin/facultycms` (Component `Ru`): Faculty directory management (9 BHU MD scholars).
  - `#/admin/enquiry` (Component `Uw`): Inquiries submitted via public website forms.
  - `#/admin/question-report` (Component `qw`): Student-reported questions for academic review.

### 2.8 Web CMS & Configurations
- **Routes:**
  - `#/admin/set-discount` (Component `Iw`): Discount coupon and percentage management.
  - `#/admin/my-performance-config` (Component `cT`): Benchmark scoring rules.
  - `#/admin/student-performance` (Component `bT`): Analytics across cohorts.
  - `#/admin/cms-about`, `#/admin/cms-vision`, `#/admin/faq` (`ga`, `Lu`, `lT`): Institutional static content.

