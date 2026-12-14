# 2026 STUDENT PLATFORM API ROUTE MAP

| Endpoint | Method | Source Equivalent | Description |
|---|---|---|---|
| `/api/student/myCourses` | GET | `student/myCourses/` | Delivers ordered course catalog (Ayurdeeksha 3.0, ProfMaster 3rd Prof, ProfMaster 2nd Prof first) |
| `/api/student/myTestSeries` | GET | `student/myTestSeries` | Delivers authentic test series catalog ordered with 2027 series first |
| `/api/student/myPaper/:seriesId` | GET | `student/myPaper/:seriesId` | Delivers complete list of test papers inside a series (all 30 tests for Score Boosting Round) |
| `/api/student/mySubjects/course/:courseId` | GET | `student/mySubjects/course/:id` | Returns subjects belonging to a course |
| `/api/student/myChapters/subject/:subjectId` | GET | `student/myChapters/subject/:id` | Returns chapters belonging to a subject |
| `/api/student/myVideos/chapter/:chapterId` | GET | `student/myVideos/chapter/:id` | Returns video lectures for an Adhyaya |
| `/api/student/myNotes/chapter/:chapterId` | GET | `student/myNotes/chapter/:id` | Returns PDF commentary notes |
| `/upload/:filename` | GET | `https://portal.pratyakshayurveda.in/upload/...` | Serves local cached assets or proxies & caches on the fly |
| `/api/test-paper/:paperId` | GET | `test-paper/:id` | Returns paper metadata and 60-120 authentic questions |
| `/api/test-response/student/startend` | POST | `test-response/student/startend` | Evaluates submitted answers, calculates score, accuracy, and records attempt |

