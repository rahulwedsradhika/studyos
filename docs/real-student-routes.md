# Authentic Student Route Inventory — Pratyaksh Ayurveda

**Platform Base URL:** `https://pratyakshayurveda.in/#/`  
**Parent Student Route:** `https://pratyakshayurveda.in/#/student`  
**Client Router:** Angular Router with HashLocationStrategy (`HashRouting`)  
**Auth Guard:** `Fe` (`canActivate`), checks `localStorage.getItem("pratyakshUser")`  

---

## 1. Student Routing Hierarchy Overview

The student portal is wrapped inside the root container component `Ii` (`app-student`), which loads:
- **`app-student-header`**: Global student top navigation bar with logo, push-menu button, theme toggle, link to public website (`webimg.png`), fullscreen toggle, search box, notifications, and student profile/logout menu.
- **`app-student-sidenav`**: Fixed multi-level sidebar navigation containing 7 core sections: Dashboard, My Courses, My Tests, Learn LiVE, My Task, My Performance, and Purchase History.
- **`router-outlet`**: Dynamically renders active student feature views.
- **`app-student-footer`**: Copyright footer with FAQ and Help links.

---

## 2. Itemized Discovered Route Inventory

| # | Exact Original Route | Component | Page Title / Purpose | Navigation Entry Point | Data Source / API Endpoint | Local Route Equivalent |
|---|---|---|---|---|---|---|
| 1 | `#/student` / `#/student/dashboard` | `oo` (`app-studentdashboard`) | Main Student Dashboard — Welcome banner and 4 course categories | Sidenav "Dashboard" link | `/api/student/checkStudent`, `/api/category/active` | `#/student` / `#/student/dashboard` |
| 2 | `#/student/courses` | `_s` / `Nc` (`app-student-courses`) | My Courses & All Enrolled Programs | Sidenav "My Courses" | `/api/student/myCourses/` | `#/student/courses` |
| 3 | `#/student/courses/:id` | `_s` | Filtered Courses by Category ID | Dashboard category cards | `/api/course/active/:id` | `#/student/courses/:id` |
| 4 | `#/student/course-category` | `Kl` | Category Selection Grid | Catalog navigation | `/api/category/active` | `#/student/course-category` |
| 5 | `#/student/subject/:id` | `wl` (`app-student-sub-course`) | Course Syllabus & Subject Modules (Public/Available) | Course cards "View Subjects" | `/api/subject/course/:id`, `/api/subject/active/:id` | `#/student/subject/:id` |
| 6 | `#/student/mysubject/:id` | `wl` (`app-student-sub-course`) | Enrolled Course Subjects | Course cards in My Courses | `/api/student/mySubjects/course/:id` | `#/student/mysubject/:id` |
| 7 | `#/student/chapter/:id` | `Zs` | Sub-subject Chapters & Adhyayas | Subject card click | `/api/sub-subject/chapter/active/:id` | `#/student/chapter/:id` |
| 8 | `#/student/mychapter/:id` | `Zs` | Enrolled Sub-subject Chapters | My Subject card click | `/api/student/myChapters/subject/:id` | `#/student/mychapter/:id` |
| 9 | `#/student/chapter-details/:id` | `al` / `Ne` | Classroom Player, Bunny Stream Videos & PDF Notes | Chapter "Open Lessons" | `/api/video/chapter/:id`, `/api/notes/chapter/:id` | `#/student/chapter-details/:id` |
| 10 | `#/student/chapter-details/:subId/:id` | `al` / `Ne` | Classroom Player with Sub-subject context | Chapter click from sub-subject | `/api/lessons/chapter/:id` | `#/student/chapter-details/:subId/:id` |
| 11 | `#/student/student-tests` | `Or` (`app-student-tests`) | Student Test Series Catalog & Packages | Sidenav "My Tests" | `/api/test-series`, `/api/student/myTestSeries` | `#/student/student-tests` |
| 12 | `#/student/student-tests-testpaper/:id` | `g` (`app-student-tests-paper`) | Test Papers inside a selected Test Series | Test Series "Explore Papers" | `/api/test-series/paper/:id` | `#/student/student-tests-testpaper/:id` |
| 13 | `#/student/student-tests-testpaper-details`| `je` | Test Paper Overview & Syllabus guidelines | Test Paper info button | `/api/test-paper/student/:id` | `#/student/student-tests-testpaper-details` |
| 14 | `#/student/exam-mode/:id` | Exam Simulator | Real 120-Question NTA Exam Engine with Timer | Test Paper "Attempt Exam" | `/api/test-paper/:id` | `#/student/exam-mode/:id` |
| 15 | `#/student/practice-mode` | `quiz-practice` | Instant Answer Feedback & Citation Training | Quick Practice button | `/api/practice-paper/` | `#/student/practice-mode` |
| 16 | `#/student/quiz-result` | `TestResult` | Post-Exam Scorecard & Answersheet Review | Exam Submission Modal | `/api/test-response/student/response/` | `#/student/quiz-result` |
| 17 | `#/student/my-performance` | `is` (`app-performance`) | Performance Analytics & Score Graphs | Sidenav "My Performance" | `/api/performance/allresponse` | `#/student/my-performance` |
| 18 | `#/student/student-my-task` | `Xn` | Daily Tasks, PYQs & Revision Drills | Sidenav "My Task" | `/api/taskQ/` | `#/student/student-my-task` |
| 19 | `#/student/learn-live` | Live Classroom | Live Batch Schedule & Upcoming Zoom Sessions | Sidenav "Learn LiVE" | `/api/liveClass/` | `#/student/learn-live` |
| 20 | `#/student/purchaseHistory` | Purchase History | Student Orders & Plan Invoices | Sidenav "Purchase History" | `/api/order/` | `#/student/purchaseHistory` |
| 21 | `#/student/invoice/:id` | Invoice Viewer | Printable Tax Invoice & Plan Details | Purchase history "View Invoice" | `/api/order/plan/:id` | `#/student/invoice/:id` |
| 22 | `#/student/edit-student-profile` | `Le` | Student Profile Editor & Target Exam Settings | Header User Menu | `/api/student/checkStudent` | `#/student/edit-student-profile` |

---

## 3. Data Flow & Local State Management

1. **Authentication:**
   - In production, missing `localStorage.getItem("pratyakshUser")` triggers redirection to `#/auth/login`.
   - On localhost development replica, `pratyakshUser` and `userDetails` are initialized automatically, granting unrestricted access to all 19 courses, 91 subjects, 510 modules, 5,427 chapters, 31 test series, and 21,013 questions.

2. **Video & PDF Delivery:**
   - Videos stream through authentic Bunny.net Stream CDN embed `https://iframe.mediadelivery.net/embed/330113/${bunnyID}` with offline HTML5 fallback.
   - Lecture and Question PDFs stream from local `/upload/` paths.

