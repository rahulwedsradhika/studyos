# Original Pratyaksh Ayurveda Admin Screen Inventory

This inventory was extracted directly from the compiled Angular Ivy production bundle (`temp_discovery/bundles/main.js` and `temp_discovery/bundles/25.js`), documenting every verified admin module, route, component, parent navigation section, table, and data relationship.

---

## 1. Core Architecture & Route Guard

- **Entry URL (Unauthenticated):** `https://pratyakshayurveda.in/#/admin`
  - Component: `yl` (Admin Sign In Form)
  - Layout: Fullscreen centered login card with "Let's Get Started", Admin Username, Password, Remember Me, Forgot pwd?, and "SIGN IN" button.
- **Entry URL (Authenticated / Loopback Dev):** `https://pratyakshayurveda.in/#/admin-panel`
  - Auth Guard: `Ve` (checks `localStorage.getItem('admin')`)
  - Root Layout Component: `qi` (`AppAdminComponent`)
  - Layout Template: `<app-header></app-header><app-sidenav></app-sidenav><div class="wrapper"><div class="container-full"><router-outlet></router-outlet></div></div><app-footer></app-footer>`

---

## 2. Navigation Structure & Module Inventory

The original admin sidebar (`app-sidenav`, decls: 293) organizes the administration platform into **15 distinct menu groups**:

| Index | Navigation Group | Route / URL | Type | Verified Sub-routes | Functionality & Data Objects |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **1** | **Dashboard** | `#/admin` or `#/admin-panel` | Direct | `''` (component `K`) | Student enrollment counters, task completion summary (80%), course distribution cards, test series distribution cards. |
| **2** | **Courses** | — | Treeview | • `add-category`<br>• `add-course`<br>• `view-course` | Manage target academic programs (AIAPGET, BAMS, Graduates, Vaidya), add new courses, set price/discount, list/view courses. |
| **3** | **Subject** | — | Treeview | • `add-subject`<br>• `view-subject`<br>• `add-sub-subject`<br>• `view-sub-subject` | Link subject modules to courses (e.g. Charaka Samhita, Sushruta Samhita) and sub-subjects (Sutra Sthana, Sharira Sthana). |
| **4** | **Chapter Bank** | — | Treeview | • `create-chapter`<br>• `view-chapter-bank`<br>• `add-chapter` | Adhyaya curriculum hierarchy, attach Bunny.net video playback IDs, upload/attach PDF lecture commentary notes. |
| **5** | **Question Bank** | — | Treeview | • `question-bank`<br>• `view-question-bank` | Multi-choice question bank (MCQ), question text, options A-D, correct answer, Sanskrit commentary, subject tagging, bulk import. |
| **6** | **Live Classes** | — | Treeview | • `add-live-class`<br>• `view-live-class`<br>• `classes-topic`<br>• `view-classes-topic`<br>• `assignLiveClasses/:id` | Live Zoom classroom scheduling, topic planning, timing, meeting ID/passcode management, scholar assignment. |
| **7** | **Tests** | — | Treeview | • `practice-test-paper`<br>• `view-practice-test-paper`<br>• `test-series`<br>• `view-test-series`<br>• `test-series-list`<br>• `test-series-list/:id` | Mock exams, timed test papers, negative marking configuration (+4/-1 or +3/-1), paper questions list, performance evaluation. |
| **8** | **Registered Students** | `registered-student` | Direct | • `view-student/:id`<br>• `view-register-student/:id`<br>• `assign-subject/:id`<br>• `assign-test-series/:id`<br>• `assign-full-course/:id` | Student user roster, enrollment history, manual course unlocking, test series assignment, contact details, payment records. |
| **9** | **Course Map** | `reports` | Direct | • `reports` | System overview of academic structure, category-to-course relationships, syllabus module mapping, and curriculum audits. |
| **10** | **Faculty** | `facultycms` | Direct | • `facultycms` | Faculty roster, designations, academic credentials, profile photos, subject specializations. |
| **11** | **Set Discount** | `set-discount` | Direct | • `set-discount` | Discount code management, promotional price reductions, expiry dates, and percentage discounts. |
| **12** | **My Performance** | `my-performance-config` | Direct | • `my-performance-config` | Benchmark scores, percentiles, ranking weights, accuracy calculation thresholds. |
| **13** | **Student Performance**| `student-performance` | Direct | • `student-performance` | Scholar examination results, question-level analytics, score distributions, and time spent per question. |
| **14** | **Notification** | — | Treeview | • `enquiry`<br>• `question-report` | Public website contact form inquiries, student doubt submissions, and flagged question report audits. |
| **15** | **Web CMS** | — | Treeview | • `prfessional-students`<br>• `cms-about`<br>• `cms-vision`<br>• `faq` | Content management for public homepage testimonials, vision statements, about us editorial, and FAQ accordions. |

---

## 3. Verified API Endpoint Mappings

Extracted from `main.js` and `25.js`:

```javascript
apiPath = {
  adminlogin: "admin/login/",
  checkAdmin: "admin/checkAdmin",
  purchaseCount: "admin/purchaseCount/",
  studentByPlan: "admin/studentByPlan/",
  category: "category/",
  course: "course/",
  subject: "subject/",
  subSubject: "subSubject/",
  chapter: "chapter/",
  chapterSubSubject: "sub-subject/chapter/active/",
  video: "video/",
  videoByChapter: "video/chapter/",
  notes: "notes/",
  notesByChapter: "notes/chapter/",
  question: "question/",
  testPaper: "test-paper/",
  testSeries: "test-series/",
  testSeriesPaper: "test-series/paper/",
  practiceTest: "practice-paper/",
  student: "student/",
  studentDtl: "student/details/",
  studentPlan: "student/plan/",
  studentTestPlan: "student/test-plan/",
  liveClass: "liveClass/",
  topic: "topic/",
  faculty: "faculty/",
  discount: "discount/",
  report: "report/",
  freeSession: "freeSession/",
  config: "config/"
};
```

