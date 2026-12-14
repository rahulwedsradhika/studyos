# PRATYAKSH AYURVEDA 2026 STUDENT PLATFORM — UPGRADE BASELINE AUDIT

## 1. Executive Summary
This audit documents the transition from the legacy 2024 student layout to the authentic 2026 Pratyaksh Ayurveda student platform, based on owner-provided visual and architectural references captured in November 2026.

## 2. Defects Identified in Old Implementation
1. **Three-Test Artificial Limit:**
   - *Cause:* In the legacy `TestSeriesListPage.jsx`, if `selectedSeries.papers` was undefined (due to the backend returning `paperID`), it fell back to a hardcoded 3-element dummy paper array (`_p1`, `_p2`, `_p3`).
   - *Resolution:* Eliminated the dummy array; created `StudentTestPapersPage.jsx` and added `/api/student/myPaper/:seriesId` endpoint to serve all 30 tests in the series.
2. **Missing Authentic 2026/2027 Test Series Banners & Artwork:**
   - *Cause:* Series banners and individual test cards displayed generic or placeholder cards instead of authentic portal artwork.
   - *Resolution:* Downloaded and mapped all 514 authentic portal banners (e.g. `1777645990779_29.png` for Score Boosting Round, `1777646007002_30.png` for Round 2, `1779602563776_Picture2.jpg` for Micro Test 1). Added an on-the-fly proxy cache for complete asset reliability.
3. **Inaccurate Course Card Layout:**
   - *Cause:* The student portal was previously reusing public e-commerce cards (with prices, "Bag", "Learn" buttons).
   - *Resolution:* Built `StudentCourseCard.jsx` featuring the authentic course banner, title, description, and white pill button with thin red outline reading **"View Subjects"**.
4. **Shell & Navigation Misalignment:**
   - *Cause:* The sidebar icons and header layout did not match the 2026 production design.
   - *Resolution:* Reconstructed `StudentSidebar.jsx` with the authentic 6-dot matrix icons for all 7 sections (`Dashboard`, `My Courses`, `My Tests`, `Learn LiVE`, `My Task`, `My Performance`, `Purchase History`) and bottom red gear button. Rebuilt `StudentHeader.jsx` with the 4 utility action buttons, light-blue soft bar, search, notification bell, circular red power button, and user silhouette. Added the floating WhatsApp support pill.

