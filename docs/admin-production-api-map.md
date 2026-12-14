# Production Admin API Map — Pratyaksh Ayurveda

**Target Production API Base:** `https://portal.pratyakshayurveda.in/api/`  
**Media Upload Endpoint:** `https://portal.pratyakshayurveda.in/api/upload`  
**Auth Scheme:** `Authorization: Bearer <adminToken>`  
**Reverse-Engineered Service Source:** `temp_discovery/bundles/main.js` (Module `1463` and `1905`) & `25.js` (Class `Rn`)  

---

## 1. Discovered API Endpoints Inventory

| Domain | Method | Production Endpoint | Admin Service Signature in Bundle | Purpose |
| :--- | :---: | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/admin/login` | `postMethodRaw("admin/login/", form)` | Authenticates administrator and returns JWT token |
| **Auth** | `GET` | `/api/admin/checkAdmin` | `getAdminMethod("admin/checkAdmin")` | Validates active administrative token session |
| **Stats** | `GET` | `/api/admin/purchaseCount/` | `getAdminMethod("admin/purchaseCount/")` | Returns course and test series enrollment counts |
| **Stats** | `GET` | `/api/admin/studentByPlan/` | `getAdminMethod("admin/studentByPlan/")` | Student distribution breakdown across tiers |
| **Courses**| `GET` | `/api/course` | `getAdminMethod("course/")` | Retrieves all 19 official academic courses |
| **Courses**| `GET` | `/api/course/allData/:id` | `getAdminMethod("course/allData/" + id)` | Course with populated subjects, tests, discounts |
| **Courses**| `GET` | `/api/course/category/:id`| `getAdminMethod("course/category/" + id)` | Filters courses matching category |
| **Courses**| `POST`| `/api/course` | `postMethodFormData("course/", formData)` | Creates new academic course |
| **Courses**| `PUT` | `/api/course/:id` | `putFormData("course/" + id, formData)` | Updates existing course record |
| **Courses**| `DELETE`| `/api/course/:id` | `deleteMethod("course/", id)` | Removes course record |
| **Category**| `GET`| `/api/category/active` | `getMethod("category/active")` | Lists 4 active categories (AIAPGET, BAMS, etc.) |
| **Category**| `POST`| `/api/category` | `postMethodFormData("category/", formData)` | Creates new category |
| **Subject**| `GET` | `/api/subject` | `getAdminMethod("subject/")` | Retrieves all 94 curriculum subjects |
| **Subject**| `GET` | `/api/subject/course/:id` | `getAdminMethod("subject/course/" + id)` | Subjects mapped to specific course |
| **Subject**| `POST`| `/api/subject` | `addSubject("subject/", data)` (FormData) | Creates subject with photo, plans, course IDs |
| **Subject**| `PUT` | `/api/subject/:id` | `updateSubject("subject/", data)` | Updates subject metadata |
| **Subject**| `DELETE`| `/api/subject/:id` | `deleteMethod("subject/", id)` | Deletes subject |
| **Modules**| `GET` | `/api/sub-subject/subject/:id` | `getAdminMethod("sub-subject/subject/" + id)` | Modules within a subject (e.g. Sthanas) |
| **Modules**| `POST`| `/api/sub-subject` | `postMethodFormData("sub-subject/", data)` | Creates sub-subject container |
| **Modules**| `PUT` | `/api/sub-subject/chapter-order`| `putMethodRaw("sub-subject/chapter-order", ...)` | Updates sequential order of chapter cards |
| **Chapter**| `GET` | `/api/chapter/:id` | `getAdminMethod("chapter/" + id)` | Retrieves chapter metadata and syllabus |
| **Chapter**| `POST`| `/api/chapter` | `postMethodFormData("chapter/", data)` | Creates new chapter |
| **Chapter**| `PUT` | `/api/chapter/:id` | `putFormData("chapter/" + id, data)` | Updates chapter metadata |
| **Chapter**| `DELETE`| `/api/chapter/:id` | `deleteMethod("chapter/", id)` | Deletes chapter |
| **Video**  | `GET` | `/api/video/chapter/:id` | `getAdminMethod("video/chapter/" + id)` | Video lectures linked to chapter |
| **Notes**  | `GET` | `/api/notes/chapter/:id` | `getAdminMethod("notes/chapter/" + id)` | PDF study materials linked to chapter |
| **Tests**  | `GET` | `/api/test-series` | `getAdminMethod("test-series/")` | Lists all 31 test series packages |
| **Tests**  | `POST`| `/api/test-series` | `addTestSeries("test-series/", data)` | Creates new test series with date windows |
| **Tests**  | `PUT` | `/api/test-series/:id` | `updateTestSeries("test-series/", data)` | Updates test series record |
| **Papers** | `GET` | `/api/test-paper` | `getAdminMethod("test-paper/")` | Lists mock test papers |
| **Papers** | `POST`| `/api/test-paper` | `addTestPaper("test-paper/", data)` | Creates test paper with question list |
| **Papers** | `PUT` | `/api/test-paper/:id` | `updateTestPaper("test-paper/", data)` | Updates test paper questions & marks |
| **Question**| `GET`| `/api/question` | `getAdminMethod("question/", params)` | Paginated MCQs with keyword & subject filter |
| **Question**| `POST`| `/api/question` | `postMethodRaw("question/", data)` | Ingests new question |
| **Question**| `DELETE`| `/api/question/:id` | `deleteMethod("question/", id)` | Deletes question |
| **Students**| `GET`| `/api/student` | `getAdminMethod("student/")` | Registered student directory |
| **Students**| `POST`| `/api/student/plan` | `postMethodRaw("student/plan/", data)` | Enrolls student into course |
| **Faculty** | `GET` | `/api/faculty` | `getAdminMethod("faculty/")` | MD scholar directory (9 scholars) |
| **Faculty** | `POST`| `/api/faculty` | `postMethodFormData("faculty/", data)` | Adds faculty member |
| **Discount**| `GET` | `/api/discount` | `getAdminMethod("discount/")` | Discount promotions |
| **Upload**  | `POST`| `/api/upload` | `postMethodFormData("upload", formData)` | Uploads binary image/PDF assets |

---

## 2. Request / Response Lifecycle Specifications

### 2.1 Course Mutation Signature (`Lo`)
```http
POST /api/course HTTP/1.1
Host: portal.pratyakshayurveda.in
Authorization: Bearer <token>
Content-Type: multipart/form-data; boundary=----WebKitFormBoundaryX

------WebKitFormBoundaryX
Content-Disposition: form-data; name="name"

Ayurdeeksha 4.0 - Advanced AIAPGET
------WebKitFormBoundaryX
Content-Disposition: form-data; name="categoryID"

63745016ab8725670aed2a32
------WebKitFormBoundaryX
Content-Disposition: form-data; name="detail"

Comprehensive clinical and samhita based master program
------WebKitFormBoundaryX
Content-Disposition: form-data; name="price"

14999
------WebKitFormBoundaryX
Content-Disposition: form-data; name="discount"

8999
------WebKitFormBoundaryX--
```

### 2.2 Question Bank Object Format (`Ek` / `u_`)
```json
{
  "_id": "63a1ba5f45fcbd36410d75a2",
  "question": {
    "type": "html",
    "hindi": "<p>रस की विशेष निवृत्ति में कौनसा महाभूत शामिल नहीं होता है-</p>",
    "eng": "<p>Which Mahabhuta is not included in the special presentation of Rasa?</p>"
  },
  "opt1": { "type": "text", "hindi": "जल, वायु, पृथ्वी (Jala, vayu, Prithvi)", "eng": "" },
  "opt2": { "type": "text", "hindi": "पृथ्वी, जल, अग्नि (Prithvi, Jala, Agni)", "eng": "" },
  "opt3": { "type": "text", "hindi": "आकाश, जल, पृथ्वी (Akasha, Jala, Prithvi)", "eng": "" },
  "opt4": { "type": "text", "hindi": "आकाश, वायु, अग्नि (Akasha, Vayu, agni)", "eng": "" },
  "correctOpt": 4,
  "solution": {
    "type": "text",
    "data": "Answer D - Cha. Su.1/ 64"
  },
  "code": "Cha. Su.1/ 64",
  "qType": "practiceTest"
}
```

