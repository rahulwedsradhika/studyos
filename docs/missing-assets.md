# Pratyaksh Ayurveda — Missing & Protected Assets Inventory

In accordance with project guidelines, this document explicitly inventories all assets and content that could not be extracted directly from public pages due to authentication or copyright boundaries, along with the fallback mechanisms and local import procedures implemented.

---

## 1. Protected Content Inventory

### 1.1 Full Question Paper Banks (Protected behind Student Login)
- **Status:** Protected by Production Authentication.
- **Evidence:** Probing `https://portal.pratyakshayurveda.in/api/test-paper/:id` returns:
  ```json
  { "status": false, "message": "Unauthorized Access", "data": {} }
  ```
- **Ethical Compliance:** No attempt was made to bypass authentication or extract protected question sets.
- **Local Implementation:** 
  - The local database was seeded with 12 authentic, high-yield Ayurveda MCQs across Samhita & Siddhant, Dravyaguna, and Rasashastra with verified Chakrapani/Dalhana commentary citations.
  - The schema mirrors the production data structure (`perQMarks: 4`, `perQNegMarks: 1`).
  - An easy JSON/CSV question importer was built into the local CMS (`/admin`) allowing the website owner to bulk-import proprietary question banks.

### 1.2 Video Lesson Streams (Bunny.net DRM Stream)
- **Status:** Protected Video Streaming CDN.
- **Evidence:** Production JavaScript bundle references `https://iframe.mediadelivery.net/embed/330113/${bunnyID}`. Video playback requires authenticated player session tokens.
- **Ethical Compliance:** No attempts were made to download DRM-protected video streams.
- **Local Implementation:**
  - Standard HTML5 video player configured with sample video stream (`BigBuckBunny.mp4`).
  - Full playback controls implemented: Seek forward/back 10s, Playback speed (0.75x to 2x), Volume, Fullscreen, and position memory.
  - Owners can drop local `.mp4` video files into `public/assets/videos/` and update lesson `video_url` paths.

### 1.3 Full PDF Downloadable Notes
- **Status:** Protected by Course Enrollment.
- **Evidence:** `notes/chapter/:id` returns an empty array for unauthorized public callers.
- **Local Implementation:**
  - Provided a sample study notes document at `public/assets/documents/sample_notes.pdf`.
  - Owner can drop proprietary study notes into `public/assets/documents/` and link them in the local database.

---

## 2. Successfully Recovered Public Assets

The following assets were legitimately downloaded and are stored locally in `public/assets/` for 100% offline localhost independence:

1. **Brand Vector Logos:**
   - `public/assets/website-assets/img/logo.svg`
   - `public/assets/website-assets/img/logo3.svg`
   - `public/favicon.png`
2. **Category & Marketing Icons:**
   - `public/assets/upload/Aiapget 1.png`
   - `public/assets/upload/graduate 114px.png`
   - `public/assets/upload/vaidya.png`
   - `public/assets/upload/1761215591667_student5.jpg`
   - `public/assets/website-assets/img/object.png`
   - `public/assets/website-assets/img/become-01.png`
   - `public/assets/website-assets/img/icon/icons8-male-user-96.png`
   - `public/assets/website-assets/img/icon/icon-4.svg`
   - `public/assets/website-assets/img/icon/icon-3.svg`
3. **Faculty & Achiever Portraits:**
   - `public/assets/website-assets/img/faculty/fac1.jpg`
   - `public/assets/website-assets/img/faculty/std1.jpg`
   - `public/assets/website-assets/img/faculty/std3.jpg`
   - `public/assets/website-assets/img/faculty/std4.jpg`
   - `public/assets/website-assets/img/faculty/std5.jpg`
   - `public/assets/website-assets/img/faculty/std6.jpg`
   - `public/assets/website-assets/img/faculty/std7.jpg`
   - `public/assets/website-assets/img/faculty/std8.jpg`
4. **News & Blog Images:**
   - `public/assets/website-assets/img/news/news1.jpg`
5. **Stylesheets & Icon Fonts:**
   - `public/assets/website-assets/css/bootstrap.min.css`
   - `public/assets/website-assets/css/style.css`
   - `public/assets/website-assets/plugins/fontawesome/css/all.min.css`

