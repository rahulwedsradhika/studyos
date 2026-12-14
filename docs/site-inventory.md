# Pratyaksh Ayurveda — Complete Website & Platform Inventory

**Target Website:** `https://pratyakshayurveda.in/`  
**Backend API Base:** `https://portal.pratyakshayurveda.in/api/`  
**Media / Asset Host:** `https://portal.pratyakshayurveda.in/` & Bunny.net Video Stream (`https://iframe.mediadelivery.net/embed/330113/`)  
**Technology Detected:** Angular SPA with Bootstrap 5, FontAwesome 6, Material Icons, Feather Icons, Slick Slider, AOS (Animate on Scroll), Zoom Web SDK, Webpack bundler.

---

## 1. Complete Route Inventory

### 1.1 Public Marketing & Institutional Routes
| Route Path | Page Name | Page Purpose | Access Classification |
|---|---|---|---|
| `/#/` or `/` | Homepage | Main landing page featuring Sanskrit banner, stats counters, value propositions, 6 Samhita pillars, course category cards, topper reviews, free demo CTA, blog highlights, contact info | Directly reproducible from public evidence |
| `/#/about-us` | About Us | Story of Pratyaksh Ayurveda, leadership vision, institutional philosophy ("Do you know who we are?"), teaching pedagogy | Directly reproducible from public evidence |
| `/#/vision` | Vision & Mission | Vision statement, Ayurvedic education modernization goals, traditional Samhita integration | Directly reproducible from public evidence |
| `/#/course-category` | Course Categories | Catalog of available academic tracks: AIAPGET, BAMS I-III, Graduates, Practicing Vaidya | Directly reproducible from public evidence & live API |
| `/#/courses/:id` | Course Listing by Category | List of active courses under selected category (e.g. AIAPGET: Ayurdeeksha 3.0, Ayurdeeksha 2.0, Pragya Vitarka 2026, ProfMaster) | Directly reproducible from live API (`course/active`, `course/category/:id`) |
| `/#/price-plan/:id` | Price Plan / Course Enrollment | Course pricing tiers, subject-wise pricing options, duration, syllabus preview, and enrollment trigger | Reproducible with local application logic |
| `/#/faculty` | Faculty Directory | 9 Faculty member cards with photos, MD(Ay) qualifications (BHU, etc.), specialization, designation | Directly reproducible from public evidence & live API (`faculty`) |
| `/#/faculty-details` | Faculty Profile | In-depth bio, academic research background, and subjects taught by individual faculty | Reproducible with local application logic |
| `/#/results` | Results & Hall of Fame | AIAPGET top rankers (e.g. Dr. Smita Pandey 2022, Dr. Suraj Kumar Sahu 2022, Dr. Vivek Tiwari 2021, Dr. Shatabdee Pati 2021, Dr. Pooja Dadhich 2022) with testimonial quotes & ranks | Directly reproducible from public evidence |
| `/#/students-review` | Student Reviews | Student testimonials, video reviews, review submission card | Directly reproducible from public evidence & local logic |
| `/#/latest-news` | Latest News & Blog | Listing of articles (e.g. "How Your Regular Studies Can Help in AIAPGET Preparation") | Directly reproducible from public evidence |
| `/#/news-details` | News Article Detail | Full blog article reading view with recent articles sidebar and social sharing | Directly reproducible from public evidence |
| `/#/books` | Books & Study Materials | Recommended reference books, Samhita editions, notes | Directly reproducible with local application logic |
| `/#/book-details` | Book Details | Book description, author details, sample chapter previews | Directly reproducible with local application logic |
| `/#/researches` | Research Papers | Published research papers, clinical case studies, monographs | Directly reproducible with local application logic |
| `/#/contact-us` | Contact Us | Inquiry form (Name, Email, Mobile, Message), direct office address in Varanasi (VNS), WhatsApp and Telegram links | Directly reproducible from public evidence |
| `/#/privacy` | Privacy Policy | Detailed privacy declaration (Data Collected, Data Uses, Payment & Billing, Security, Your Rights, Information Sharing) | Directly reproducible from public evidence |
| `/#/terms` | Terms & Conditions | Official terms (Pricing, Payments & Refunds, Content Access, Organization Rights, Disclaimers, Dispute Resolution) | Directly reproducible from public evidence |
| `/#/auth/login` | Student Login | Login form with mobile number / email and password / OTP flow | Public flow inspectable; bypassed locally via LOCAL_DEMO_MODE |
| `/#/auth/register` | Student Registration | Registration form (Full Name, Email, Mobile, State, College, Course Preference) | Public flow inspectable; saved locally |

### 1.2 Commerce & Cart Routes
| Route Path | Page Name | Page Purpose | Access Classification |
|---|---|---|---|
| `/#/cart` | Shopping Bag / Cart | Cart items listing ("Please add items 📗 to bag 👜"), item removal, price calculation, discount coupon entry | Reproducible with local application logic |
| `/#/checkout` | Checkout | Address details, order summary, price breakdown, payment gateway simulation | Simulated locally (no real transactions) |
| `/#/cart-invoice` | Invoice Preview | Receipt and itemized invoice preview | Reproducible with local application logic |
| `/#/invoice/:id` | Order Invoice | Generated order tax invoice with download/print functionality | Reproducible with local application logic |
| `/#/purchaseHistory` | Purchase History | Student course enrollments and payment transaction receipts | Reproducible with local application logic |

### 1.3 LMS & Student Learning Routes
| Route Path | Page Name | Page Purpose | Access Classification |
|---|---|---|---|
| `/#/dashboard` | Student Dashboard | Overview of enrolled courses, recent video lessons, upcoming mock tests, performance radar, study progress | Reproducible with local application logic |
| `/#/student-courses` | My Enrolled Courses | Active course cards with progress bars and "Resume Learning" buttons | Reproducible with local application logic |
| `/#/subjects/:id` | Subject Modules | List of subjects under course (e.g. Charaka Samhita Purvardha, Sushruta Samhita, Ayurveda Subjects, Modern Subjects) | Directly reproducible from live API (`subject/course/:id`) |
| `/#/chapters/:id` | Chapter Index | Chapters within a subject (e.g. Sutra Sthana, Nidana Sthana, Vimana Sthana, Shareera Sthana) | Directly reproducible from live API (`sub-subject/chapter/active/:id`) |
| `/#/chapter-details/:id` | Lesson Player & Resources | Video lesson player (Bunny Stream / HTML5), chapter notes (PDF viewer), lecture transcript, lesson completion toggle | Reproducible with local video/PDF player |
| `/#/student-tests` | Student Test Series | 31 Test Series catalog (State PSC AMO, Pragya Vitarka Rounds 1-7, UPSC AMO, Prayag Sangam) | Directly reproducible from live API (`test-series`) |
| `/#/student-tests-testpaper/:id` | Test Paper Instructions | Test rules, duration (45-120 min), question count, marks per question (+4/-1 or +3/-1), start test CTA | Directly reproducible from live API (`test-series`) |
| `/#/exam-mode/:id` | Live Mock Test Engine | Complete NTA/AIAPGET style test engine: countdown timer, question palette (1-120), Save & Next, Mark for Review, Clear Response, Question status indicator | Reproducible with local application logic & real timer/scoring |
| `/#/quiz-practice/:id` | Practice Mode MCQ | Subject/topic-wise MCQ practice with instant answer checking, explanation, Sanskrit references, and question bookmarking | Reproducible with local application logic |
| `/#/quiz-result` | Test Result & Analytics | Score calculation, accuracy percentage, time spent, positive/negative marks breakdown, subject-wise analysis | Reproducible with local application logic |
| `/#/student-answersheet` | Answer Review | Question-by-question review with student choice vs correct answer and detailed explanation | Reproducible with local application logic |
| `/#/student-rank-list` | Test Rank List | Leaderboard of top test takers with percentiles and scores | Reproducible with local application logic |
| `/#/my-performance` | Performance Analytics | Overall accuracy trends, tests completed, strengths & weak subject breakdown | Reproducible with local application logic |
| `/#/edit-student-profile` | Student Profile | Profile management (name, phone, college, avatar, target exam year) | Reproducible with local application logic |
| `/#/admin` & `/admin-panel` | Admin CMS | Local management interface for courses, subjects, chapters, questions, test series, faculty, blog posts | Reproducible locally without login (restricted to localhost) |

---

## 2. Shared & Interactive Components Inventory

### 2.1 Navigation & Global UI
- **Global Header / Topbar:**
  - Notice ticker / Announcement ("Free Demo: As a guest scholar | Complete course demo")
  - Social icons: WhatsApp, Telegram, YouTube, Facebook, Instagram, LinkedIn, Twitter/X
  - Brand Logo: Vector SVG logo (`assets/website-assets/img/logo.svg`)
  - Primary Navigation Menu: Courses dropdown, News, Achievements dropdown (Student Review, Results), Know Us dropdown (About Us, Vision, Faculty), Contact Us
  - User Actions: Cart icon with item count badge, "Login" button, "Register" button (in Local Demo Mode: "Demo Learner" avatar & Dashboard link)
  - Mobile Offcanvas Hamburger Navigation menu
- **Global Footer:**
  - Brand identity, Sanskrit motto: `तिष्ठत्युपरि युक्तिज्ञो द्रव्यज्ञानवतां सदा ||`
  - Quick links (About us, Courses, Results, Test Series, News)
  - Contact details (Varanasi office, `infopratyakshayurveda@gmail.com`, `+91 8795776006`)
  - Terms of Service & Privacy Policy links
  - Copyright statement

### 2.2 Reusable Content Components
- **Hero Banner:** Dynamic headline with Sanskrit typography, call-to-action buttons, animated floating Ayurveda badge icons
- **Stat Counters:** Live animated numbers (159,673+ Students, 35,486+ Hours of Lectures, 8,189,465+ Questions Practiced, 102,447+ Tests Taken)
- **Feature Cards (Samhita Pillars):** 6 Ayurvedic pillars of knowledge: विद्या (Vidya), वितर्क (Vitarka), विज्ञान (Vijnana), स्मृति (Smriti), तत्परता (Tatparata), क्रिया (Kriya)
- **Course Category Tabs & Cards:** Interactive category selection switching between AIAPGET, BAMS I-III, Graduates, Practicing Vaidya
- **Course Card:** Thumbnail, course title, category tag, brief syllabus overview, lecture count, enrolled student count, price tag, "View Course" action
- **Faculty Card:** Doctor photo, MD(Ay) degree, BHU affiliation, specialization, bio
- **Testimonial / Topper Carousel:** Topper photo, name, AIAPGET exam year, rank, personal quote
- **Video Player Component:** HTML5 custom video player supporting Play/Pause, Seek, Volume, Playback Speed (0.75x to 2x), Fullscreen, and position memory
- **MCQ Question Engine:**
  - Single-choice radio options
  - Question status palette (Answered, Unanswered, Marked for Review, Not Visited)
  - Countdown timer with auto-submit
  - Immediate feedback mode for practice
- **Toast Notifications:** Alert banner for item added to cart, test submitted, bookmark saved, profile updated
- **Local CMS / Admin Interface:** Tabbed panel to add/edit/delete courses, subjects, chapters, questions, faculty, and import JSON/CSV

---

## 3. Design System Specifications

- **Primary Colors:**
  - Brand Saffron / Orange: `#f57105` (Hover: `#e06500`, Subtle BG: `#fff8f0`)
  - Deep Navy / Primary Heading: `#181d1f` and `#052c65`
  - Accent Blue: `#0d6efd`
  - Neutral Gray / Body Text: `#495057` and `#6c757d`
  - Subtle Background: `#f8f9fa` and `#fdfdfd`
  - Border Color: `#dee2e6` and `#e9ecef`
  - Success Green: `#198754`
  - Danger / Error Red: `#dc3545`
- **Typography:**
  - Primary Font: `Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
  - Sanskrit / Devanagari Font: `Roboto, "Noto Sans Devanagari", sans-serif`
  - Iconography: FontAwesome 6 Free & Brands, Material Icons, Feather Icons
- **Breakpoints:**
  - Mobile Small: 360px - 390px
  - Mobile Large: 480px
  - Tablet: 768px
  - Desktop / Laptop: 1024px
  - Large Desktop: 1440px - 1920px

---

## 4. Observed API Dependencies & Data Feeds

1. **`category/active`**: Returns active course categories (AIAPGET, BAMS, etc.).
2. **`course`**: Returns all 19 courses with IDs, titles, descriptions, category links, and images.
3. **`course/active`**: Active courses for public display.
4. **`faculty`**: 9 faculty doctors with qualifications and photos.
5. **`test-series`**: 31 comprehensive test series with individual paper configurations, time durations, and question metadata.
6. **`subject/course/:id`**: Subjects belonging to a course (e.g. 9 subjects in Ayurdeeksha 3.0).
7. **`sub-subject/chapter/active/:id`**: Chapters under a subject (e.g. Sutra Sthana, Nidana Sthana, etc.).
8. **Protected Endpoints (Require Auth on Production):**
   - `test-paper/:id`: Full test questions (returns 401/Unauthorized on production without login).
   - `video/chapter/:id`: Video media IDs (Bunny Stream IDs).
   - `student/myCourses`: Enrolled student data.

---

## 5. Local Reproduction Architecture & Strategy

- **Authentication Strategy (Phase 3):**
  - Production requires SMS OTP / credentials.
  - On Localhost Replica, authentication is 100% removed in favor of **LOCAL_DEMO_MODE**.
  - A default "Dr. Demo Learner (AIAPGET Aspirant)" profile is pre-initialized.
  - Direct access is granted to all public and LMS routes without login prompts.
- **Persistence:**
  - Local SQLite database storing courses, categories, subjects, chapters, questions, tests, submissions, bookmarks, cart, and contact inquiries.
  - LocalStorage sync for instantaneous frontend state persistence.
- **Asset Storage:**
  - All permitted images, icons, and fonts downloaded directly into `public/assets/` to ensure full offline localhost autonomy without reliance on external servers.
- **Routing:**
  - Modern HTML5 history routing with automatic hash fallback (`#/`) support so both direct URLs (`/courses`) and legacy hash URLs (`/#/courses`) work seamlessly.

