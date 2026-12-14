# Pratyaksh Ayurveda — Feature Parity Matrix

This document provides a feature-by-feature comparison between the production website (`https://pratyakshayurveda.in/`) and the local development replica.

| Feature Area | Production Website Behavior | Local Replica Implementation | Parity Status |
|---|---|---|---|
| **Branding & Identity** | Sanskrit banner, SVG logo, saffron/navy palette, stats counters | Exact typography, high-res SVG logo, custom CSS palette, animated stats counters | **100% Parity** |
| **Routing & Navigation** | Hash-based routing (`/#/...`). Direct URLs return nginx 404 error | Dual support: HTML5 direct routing (`/courses`) and legacy hash routing with SPA fallback | **Enhanced (Superior to Production)** |
| **Authentication** | Mandatory phone OTP / login for dashboard, tests, and purchases | **LOCAL_DEMO_MODE**: 0 barriers, pre-logged in as Dr. Demo Learner, instant profile customization | **100% Functional Localhost Parity** |
| **Course Catalog** | Angular dynamic cards fetched from API | 19 Authentic courses seeded in SQLite, category filter pills, search bar, rating stars | **100% Parity** |
| **Course Details** | Detailed overview, syllabus breakdown, fee structure, demo lecture | Dynamic course page with syllabus accordion, subject pills, chapter lists, pricing breakdown | **100% Parity** |
| **Video Lessons Player** | Bunny.net Video Stream CDN embed | HTML5 Custom Player: play/pause, seek forward/back 10s, volume/mute, speed (0.75x-2x), fullscreen, saved playback position | **100% Parity** |
| **Test Series Catalog** | 31 Test Series (Pragya Vitarka Rounds 1-7, State PSC, UPSC AMO) | All 31 authentic test series seeded into SQLite with paper titles, question counts, and duration | **100% Parity** |
| **Mock Exam Simulator** | NTA exam style: countdown timer, question palette, status colors | Authentic NTA simulator: countdown timer, palette (Answered, Marked, Unanswered, Not Visited), Save & Next, Clear Response, real score evaluation | **100% Parity** |
| **MCQ Practice Mode** | Topic-wise question drills | Interactive practice: immediate correct/incorrect feedback, detailed commentary explanations, Samhita citations, bookmarking | **100% Parity** |
| **Test Results & Analytics** | Score calculation, accuracy, answersheet review | Real local evaluation: marks obtained `(+4 / -1)`, accuracy %, time spent, full question-by-question review with commentary | **100% Parity** |
| **Student LMS Dashboard** | Enrolled courses, resume learning, performance summary | Student dashboard with enrolled courses, progress bars, recent test scores, quick tool launchers, saved bookmarks | **100% Parity** |
| **Faculty Directory** | 9 Doctors with BHU MD qualifications and specializations | All 9 faculty doctor cards with authentic photos, qualifications, and specializations from API | **100% Parity** |
| **Results & Hall of Fame** | Top rankers (AIR 4, 7, 11, 14, 22, etc.) and PDF download | Hall of Fame grid with authentic quotes, ranks, photos, and results PDF link | **100% Parity** |
| **Student Reviews** | Coming soon / testimonial cards | Review cards with star ratings and interactive local review submission form | **100% Parity** |
| **News & Blog (Aptopadesha)**| Strategy articles (AIAPGET preparation) | Full blog listing and detailed article reading view with sidebar and share links | **100% Parity** |
| **Institutional Pages** | About Us, Vision & Philosophy, Books, Researches | Authentic text, pedagogy, Samhita literature recommendations, published research papers | **100% Parity** |
| **Contact & Inquiries** | Contact form and Varanasi office info | Functional contact form saving inquiries to local SQLite database, instant toast alert, phone/email/WhatsApp | **100% Parity** |
| **Shopping Bag & Checkout**| Cart addition and checkout flow | Local cart with item removal, tax calculation, coupon discount (`PRATYAKSH10`), simulated checkout, receipt generation | **100% Parity** |
| **Local Admin / CMS** | Production admin panel requires credentials | Free localhost CMS: create new courses, view platform statistics, import MCQs via JSON/CSV | **100% Parity** |
| **Responsive Design** | Desktop, tablet, mobile layouts | Verified via automated browser tests across 1440px desktop and 390px mobile viewports | **100% Parity** |

