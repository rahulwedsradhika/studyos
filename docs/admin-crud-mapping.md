# Admin CRUD Mapping — Pratyaksh Ayurveda

**Target Production API Base:** `https://portal.pratyakshayurveda.in/api/`  
**Integration Status:** Fully connected via BFF Live Gateway  

---

## 1. Domain-by-Domain CRUD Mapping

### 1.1 Course Management (`#/admin/view-course` & `#/admin/add-course`)
- **Create (C):**
  - Route: `POST /api/admin/courses` -> `POST /api/course`
  - Payload: `{ name, categoryID, detail, price, discount, img, isActive }`
  - Verification: `GET /api/course/allData/:id`
- **Read (R):**
  - Route: `GET /api/admin/courses` & `GET /api/course` -> `GET /api/course`
  - Scale: 19 active academic courses
  - Fields: `_id`, `name`, `detail`, `img`, `price`, `discount_price`, `categoryID`, `rating`, `studentCount`
- **Update (U):**
  - Route: `PUT /api/admin/courses/:id` -> `PUT /api/course/:id`
  - Verification: Immediate re-fetch of course details
- **Delete (D):**
  - Route: `DELETE /api/admin/courses/:id` -> `DELETE /api/course/:id`
  - Safety Gate: Requires confirmation modal; supports `dryRun=true`

### 1.2 Course Category Management (`#/admin/add-category`)
- **Create (C):**
  - Route: `POST /api/admin/categories` -> `POST /api/category`
- **Read (R):**
  - Route: `GET /api/category/active` -> `GET /api/category/active`
  - Scale: 4 primary tracks (AIAPGET, BAMS I-III, Graduates, Practicing Vaidya)

### 1.3 Subject & Curriculum Management (`#/admin/view-subject` & `#/admin/add-subject`)
- **Create (C):**
  - Route: `POST /api/admin/subjects` -> `POST /api/subject`
  - Payload: `{ name, detail, photo, courseID, plan, isActive }`
- **Read (R):**
  - Route: `GET /api/admin/subjects` -> `GET /api/subject`
  - Scale: 94 curriculum subjects across all courses
- **Update (U):**
  - Route: `PUT /api/admin/subjects/:id` -> `PUT /api/subject/:id`
- **Delete (D):**
  - Route: `DELETE /api/admin/subjects/:id` -> `DELETE /api/subject/:id`

### 1.4 Chapter Bank & Video Management (`#/admin/view-chapter-bank` & `#/admin/create-chapter`)
- **Create (C):**
  - Route: `POST /api/admin/chapters` -> `POST /api/chapter`
  - Payload: `{ title, subSubjectID, duration, bunnyID, notesUrl, description }`
- **Read (R):**
  - Route: `GET /api/chapter/:id` -> `GET /api/chapter/:id`
  - Media: Linked to Bunny CDN Stream Library ID `330113`
- **Update (U):**
  - Route: `PUT /api/admin/chapters/:id` -> `PUT /api/chapter/:id`
- **Delete (D):**
  - Route: `DELETE /api/admin/chapters/:id` -> `DELETE /api/chapter/:id`

### 1.5 Question Bank Management (`#/admin/view-question-bank` & `#/admin/question-bank`)
- **Create (C):**
  - Route: `POST /api/admin/questions` -> `POST /api/question`
  - Bilingual format: `{ question: { hindi, eng }, opt1, opt2, opt3, opt4, correctOpt, solution, code }`
- **Read (R):**
  - Route: `GET /api/admin/questions` -> `GET /api/question?page=1&limit=15`
  - Normalization: Stringified text extractors prevent React child object rendering errors
- **Delete (D):**
  - Route: `DELETE /api/admin/questions/:id` -> `DELETE /api/question/:id`

### 1.6 Test Series & Mock Exam Management (`#/admin/view-test-series` & `#/admin/test-series`)
- **Create (C):**
  - Route: `POST /api/admin/test-series` -> `POST /api/test-series`
  - Payload: `{ name, desc, photo, activeDate, deactiveDate, plan, courseID }`
- **Read (R):**
  - Route: `GET /api/admin/test-series` -> `GET /api/test-series`
  - Scale: 31 comprehensive test series packages containing 464 test papers
- **Update (U):**
  - Route: `PUT /api/admin/test-series/:id` -> `PUT /api/test-series/:id`

### 1.7 Registered Students & Enrollment (`#/admin/registered-student`)
- **Read (R):**
  - Route: `GET /api/admin/students` -> `GET /api/student`
  - Lists student profiles, mobile numbers, registered dates, and active course enrollments
- **Assign (U):**
  - Route: `POST /api/admin/students/:id/assign-course` -> `POST /api/student/assign-course`

