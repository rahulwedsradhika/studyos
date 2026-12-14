# Admin Functional Parity & Workflow Verification

Audit verifying that all original administrative workflows, database operations, and content management capabilities operate cleanly on localhost without external cloud dependencies or credentials.

---

## 1. Functional Workflow Matrix

| Administrative Workflow | Backend Endpoint / Service | Database Entity | Observed Behavior & Parity |
| :--- | :--- | :--- | :--- |
| **Authentication & Auto-Activation** | `GET /api/admin/checkAdmin` | In-memory session adapter | **Verified**: Loopback localhost activates authenticated Superadmin profile (`Dr. Administrator`) without credentials; direct refresh works on both `/#/admin` and `/#/admin-panel`. |
| **Dashboard Distribution Metrics** | `GET /api/admin/purchaseCount`<br>`GET /api/admin/stats` | `courses`, `test_series`, `questions`, `inquiries` | **Verified**: Returns live student counts for all 19 courses and 31 test series batches; displays dynamic color badges. |
| **Course Listing & Filtering** | `GET /api/course`<br>`GET /api/category/active` | `courses`, `categories` | **Verified**: Lists all 19 courses with thumbnail, category badge, pricing, and scholar count; supports instant search and category filter. |
| **Course Creation & Editing** | `POST /api/admin/courses`<br>`PUT /api/admin/courses/:id` | `courses` table (SQLite) | **Verified**: Inserts new academic courses into SQLite database with category mapping, pricing, syllabus overview; immediately available across public catalog and student LMS. |
| **Course Deletion** | `DELETE /api/admin/courses/:id` | `courses` table (SQLite) | **Verified**: Prompts confirmation, removes record from database, refreshes view table. |
| **Category Management** | `GET /api/category`<br>`POST /api/admin/categories` | `categories` table (SQLite) | **Verified**: Manages AIAPGET, BAMS I-III, Graduates, and Practicing Vaidya with action tabs ("Get Accelerated", "Start Growing") and circular badges. |
| **Subject & Module Linking** | `GET /api/subject/course/:id`<br>`POST /api/admin/subjects` | `subjects` table (SQLite) | **Verified**: Maps classical Samhitas (Charaka, Sushruta, Ashtanga, Dravyaguna) to target courses; adds new subjects with Sthana descriptions. |
| **Chapter & Media Attachment** | `GET /api/sub-subject/chapter/active/:id`<br>`POST /api/admin/chapters` | `chapters`, `lessons` tables (SQLite) | **Verified**: Creates Adhyaya records, attaches Bunny.net Stream CDN video UUIDs, and links commentary PDF notes URLs. |
| **Question Bank Pagination & Search** | `GET /api/admin/questions` | `questions` table (SQLite) | **Verified**: Server-side paginated MCQ repository (15 per page across 21,013 questions) with full-text search and Samhita subject filter. |
| **Individual MCQ Creation** | `POST /api/admin/questions` | `questions` table (SQLite) | **Verified**: Validates question statement, options A-D, correct option selection, and Samhita verse reference; persists to SQLite. |
| **Bulk Question Importer** | `POST /api/admin/import-questions` | `questions` table (SQLite) | **Verified**: Validates and imports arbitrary JSON arrays of question objects with explanation commentary and subject tags. |
| **Test Series & Mock Drill Management** | `GET /api/test-series`<br>`POST /api/admin/test-series` | `test_series` table (SQLite) | **Verified**: Configures NTA-pattern mock drill rounds, negative marking rules (+4/-1), and pricing. |
| **Scholar Roster & Manual Unlocking** | `GET /api/admin/students`<br>`POST /api/admin/students/:id/assign-course` | Student progress & enrollment adapter | **Verified**: Lists registered student scholars; modal enables instant manual unlocking of any course without payment. |
| **Curriculum Course Map / Reports** | `GET /api/category`<br>`GET /api/course` | `categories`, `courses` | **Verified**: Visual audit view rendering complete hierarchical mapping of all academic categories and child courses. |
| **Faculty & Instructors CMS** | `GET /api/faculty`<br>`POST /api/admin/faculty` | `faculty` table (SQLite) | **Verified**: Manages faculty profiles, designations, academic credentials, and Samhita specializations. |
| **Student Inquiries & Contact Messages** | `GET /api/admin/enquiries` | `inquiries` table (SQLite) | **Verified**: Logs and reviews public contact messages, phone numbers, and doubt inquiries in real time. |
| **Web CMS & Configuration** | `GET /api/testimonials` | `testimonials`, `blogs` | **Verified**: Editorial control for public testimonials, About Us text, Vision statement, and coupon discount percentages. |

