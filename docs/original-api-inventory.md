# Original Production API Inventory — Pratyaksh Ayurveda

**Target Production API Base URL:** `https://portal.pratyakshayurveda.in/api/`  
**Web Application Frontend Base:** `https://pratyakshayurveda.in/`  
**Media Delivery CDN:** `https://iframe.mediadelivery.net/embed/330113/` (Bunny.net Stream Library ID: `330113`)  
**Static Asset / Upload Host:** `https://portal.pratyakshayurveda.in/upload/`  
**Audit Date:** 2026-11-11  

---

## 1. Executive Summary

A comprehensive reverse-engineering audit was performed against the production Angular bundles (`main.js`, `454.js`, `25.js`, `566.js`) and live endpoints of the Pratyaksh Ayurveda platform.

The audit discovered a total of **42 REST API endpoints** powering the academic curriculum, video streaming, mock examination simulator, user dashboards, and administrative CMS.

---

## 2. Complete Discovered Endpoint Specifications

### 2.1 Course Categories & Banners

#### `GET /api/category/active`
- **Method:** `GET`
- **Authentication:** None (Public)
- **Purpose:** Retrieves all active primary educational categories for the navigation bar and course filters.
- **Response Structure:**
  ```json
  {
    "status": true,
    "message": "Category list retrieved successfully",
    "data": [
      {
        "_id": "63745016ab8725670aed2a32",
        "name": "AIAPGET",
        "tab": "AIAPGET",
        "detail": "Targeted batch for Post-Graduate Ayurveda Entrance Examination",
        "img": "upload/1670997120790_AIAPGET.png",
        "isActive": 1
      }
    ]
  }
  ```
- **Local Implementation Strategy:** Implemented via SQLite table `categories`. Pre-seeded with all 4 authentic production categories.

#### `GET /api/banner`
- **Method:** `GET`
- **Authentication:** None
- **Purpose:** Retrieves promotional and seasonal banner images for the homepage slider.
- **Local Strategy:** Served from local database and static assets.

---

### 2.2 Course Catalog & Details

#### `GET /api/course` & `GET /api/course/active`
- **Method:** `GET`
- **Authentication:** None (Public)
- **Purpose:** Lists all 19 official academic courses published across all four categories.
- **Response Structure:**
  ```json
  {
    "status": true,
    "message": "Course list retrieved successfully",
    "data": [
      {
        "_id": "69f30ebda08eda4f22febd85",
        "name": "Ayurdeeksha 3.0",
        "detail": "Comprehensive flagship foundation batch for AIAPGET 2026...",
        "img": "upload/1778241088737_Ayurdeeksha 3.0.jpg",
        "categoryID": {
          "_id": "63745016ab8725670aed2a32",
          "name": "AIAPGET"
        },
        "price": 14999,
        "discount": 8999,
        "purchaseType": "course",
        "isActive": 1
      }
    ]
  }
  ```
- **Local Strategy:** Direct retrieval from SQLite table `courses`.

#### `GET /api/course/allData/:courseId`
- **Method:** `GET`
- **Parameters:** `courseId` (MongoDB ObjectId)
- **Purpose:** Detailed course record containing populated subjects, test series associations, live class configs, and discounts.
- **Response Shape:**
  ```json
  {
    "status": true,
    "message": "Course all data retrieved successfully",
    "data": {
      "_id": "69f30ebda08eda4f22febd85",
      "name": "Ayurdeeksha 3.0",
      "subjects": [ ... ],
      "testSeries": [ ... ],
      "discount": [ ... ]
    }
  }
  ```

#### `GET /api/course/category/:categoryId`
- **Method:** `GET`
- **Parameters:** `categoryId`
- **Purpose:** Filters courses specifically matching an academic track (e.g. BAMS I-III or AIAPGET).

---

### 2.3 Subject, Module & Chapter Curriculum Hierarchy

The original system implements a 3-tier hierarchical curriculum structure:

$$\text{Course} \longrightarrow \text{Subject} \longrightarrow \text{Sub-Subject (Module)} \longrightarrow \text{Individual Chapters}$$

#### `GET /api/subject/course/:courseId`
- **Method:** `GET`
- **Parameters:** `courseId`
- **Purpose:** Returns all academic subjects belonging to a course (e.g., Charaka Samhita Purvardha, Dravyaguna, Shalya Tantra).
- **Observed Scale:** 91 subjects identified across the 19 courses.
- **Response Structure:**
  ```json
  {
    "status": true,
    "message": "Subject list",
    "data": [
      {
        "_id": "69f44243a08eda4f2205253e",
        "name": "Charaka Samhita (Purvardha)",
        "courseID": "69f30ebda08eda4f22febd85",
        "detail": "Sutra Sthana, Nidana Sthana...",
        "icon": "book-open"
      }
    ]
  }
  ```

#### `GET /api/sub-subject/chapter/active/:subjectId`
- **Method:** `GET`
- **Parameters:** `subjectId`
- **Purpose:** Retrieves the modules (sub-subjects) within a subject, containing embedded array `chapterID` holding all individual chapter lessons.
- **Observed Scale:** 510 modules containing 5,427 chapters.
- **Embedded Structure:**
  ```json
  {
    "_id": "6a007648e45c176dfc09ed94",
    "name": "DEMO for Guest Students",
    "subjectID": "69f44243a08eda4f2205253e",
    "chapterID": [
      {
        "_id": "6a018d2b7a2ab56df334ea51",
        "name": "Charaka Sutra 17",
        "desc": "कियन्तः शिरसीय अध्याय",
        "faculty": "Dr Rahul Parihar",
        "img": "upload/1778513122783_thumbnail ch su 17.jpeg",
        "practiceTestList": [ ... ]
      }
    ]
  }
  ```

#### `GET /api/chapter/:chapterId`
- **Method:** `GET`
- **Parameters:** `chapterId`
- **Purpose:** Retrieves individual chapter metadata, syllabus description, and assigned faculty.

---

### 2.4 Video Lecture Delivery & Study Notes

#### `GET /api/video/chapter/:chapterId`
- **Method:** `GET`
- **Parameters:** `chapterId`
- **Purpose:** Retrieves all video lectures associated with an individual chapter.
- **Key Media Fields:**
  - `bunnyID`: Unique identifier on Bunny.net Stream CDN (e.g. `a332cfc3-37f5-4e1b-a558-5d7c14ad167f`).
  - `vimoID`: Secondary fallback identifier.
  - `duration`: Stated video runtime (e.g. `59 Min`, `48 Min`).
  - `secureEmbedUrl`: Optional signed embed token.
- **Playback URL Pattern:**
  $$\text{https://iframe.mediadelivery.net/embed/330113/}\{\text{bunnyID}\}?\text{autoplay=false}$$
- **Local Implementation Strategy:** HTML5 custom player wrapping Bunny.net responsive iframe with playback speed selector, fullscreen, and position persistence.

#### `GET /api/notes/chapter/:chapterId`
- **Method:** `GET`
- **Parameters:** `chapterId`
- **Purpose:** Retrieves study materials and Samhita notes in PDF format.
- **Key Fields:** `title`, `desc`, `docPath` (e.g. `upload/1778514035013_Charaka Sutra Demo.pdf`).

---

### 2.5 Test Series, Papers & Question Bank

#### `GET /api/test-series`
- **Method:** `GET`
- **Authentication:** None (Public)
- **Purpose:** Retrieves all 31 test series packages with paper counts, pricing plans, and course mappings.
- **Total Papers Observed:** 464 unique test papers.

#### `GET /api/test-paper/student/:paperId`
- **Method:** `GET`
- **Parameters:** `paperId`
- **Authentication:** Production requires session; **Localhost operates in zero-login LOCAL_DEMO_MODE**.
- **Purpose:** Retrieves the complete test paper with full question items, options, solutions, and marking schemes.
- **Payload Size:** ~130 KB to 250 KB per paper.
- **Response Structure:**
  ```json
  {
    "status": true,
    "message": "Test Paper",
    "data": {
      "_id": "668e2edbc3c96566bbd09f47",
      "title": "DEMO TEST",
      "totalQuestions": 120,
      "totalMarks": 480,
      "perQMarks": 4,
      "perQNegMarks": 1,
      "duration": 40,
      "questionList": [
        {
          "_id": "668e3392c3c96566bbd0a393",
          "question": {
            "hindi": "<p>रस की विशेष निवृत्ति में कौनसा महाभूत शामिल नहीं होता है-<br>Which Mahabhuta is not included in the special presentation of Rasa?</p>",
            "eng": ""
          },
          "opt1": { "hindi": "पृथ्वी (Prithvi)", "eng": "" },
          "opt2": { "hindi": "अग्नि (Agni)", "eng": "" },
          "opt3": { "hindi": "आकाश (Akasha)", "eng": "" },
          "opt4": { "hindi": "वायु (Vayu)", "eng": "" },
          "correctOpt": 1,
          "solution": { "data": "Answer A - Cha. Su.1/ 64" }
        }
      ]
    }
  }
  ```

#### `GET /api/question/:questionId`
- **Method:** `GET`
- **Parameters:** `questionId`
- **Purpose:** Direct retrieval of an individual question object for practice drills and bookmark review.

#### `POST /api/test-response/student/startend`
- **Method:** `POST`
- **Purpose:** Records student test start and finish timestamps, calculating marks and accuracy.
- **Evaluation Formula:**
  $$\text{Score} = (\text{Correct} \times \text{perQMarks}) - (\text{Incorrect} \times \text{perQNegMarks})$$

---

### 2.6 Faculty, Reviews & Institutional Endpoints

#### `GET /api/faculty`
- **Method:** `GET`
- **Purpose:** Returns directory of all 9 BHU MD faculty scholars with qualifications, specializations, and photos.

#### `GET /api/statistics/site`
- **Method:** `GET`
- **Purpose:** Platform counter metrics (hours studied, students guided, tests taken, questions practiced).

