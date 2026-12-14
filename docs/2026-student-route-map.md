# 2026 STUDENT PLATFORM ROUTE MAP

## Authentic Client Hash Routes

| Route | Page Component | Purpose & Visual Structure |
|---|---|---|
| `#/student` | `DashboardPage` | Student Dashboard home with greeting, quick links, study overview |
| `#/student/courses` | `CoursesPage` / `StudentCourseCard` | 3-column Course Catalog with promotional banners & "View Subjects" pill buttons |
| `#/student/student-tests` | `StudentTestSeriesPage` | 3-column Test Series Catalog with large banners (2027 Pragya Vitarka series) & "View Tests" buttons |
| `#/student/student-tests-testpaper/:id` | `StudentTestPapersPage` | 4-column Individual Test Papers Grid (e.g. 30 Micro Tests in Score Boosting Round) with test banners & "Go" buttons |
| `#/student/subject/:id` | `SubjectModulesPage` | Subject breakdown for a selected course |
| `#/student/chapter/:id` | `ChapterLessonsPage` | Chapters and Adhyayas within a chosen subject |
| `#/student/chapter-details/:id` | `LessonViewPage` | Video classroom with 16:9 Bunny CDN Stream player and commentary notes PDF |
| `#/student/exam-mode/:id` | `ExamEnginePage` | Full-screen NTA exam simulator with countdown timer, question palette, and instant review |
| `#/student/practice-mode` | `PracticeModePage` | MCQ Practice mode with immediate feedback and classical references |
| `#/student/my-performance` | `PerformancePage` | Analytics, test attempt history, scores, and accuracy tracking |
| `#/student/purchaseHistory` | `PurchaseHistoryPage` | Order transactions and invoice references |
| `#/student/student-my-task` | `DashboardPage` | Student study tasks and schedule |
| `#/student/learn-live` | `DashboardPage` | Live lecture schedule and links |

