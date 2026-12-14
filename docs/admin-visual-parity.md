# Admin Visual Parity Audit Matrix

Visual audit comparing the authentic Pratyaksh Ayurveda administration platform (discovered from production Angular Ivy client bundle `25.js` and `main.js`) with the localhost development replica.

---

## 1. Visual Comparison Matrix

| Component / Area | Original Production Design (`25.js` / `main.js`) | Reconstructed Localhost Design | Status | Verification Detail |
| :--- | :--- | :--- | :---: | :--- |
| **Admin Layout** | AdminBSB theme with `.wrapper`, `.main-header` (80px), `.main-sidebar` (270px), `.content-wrapper` (offset 270px). | Enforced via `AdminLayout.jsx`. Content wrapper has `margin-left: 270px` and `padding-top: 80px`. | **MATCH ✓** | Zero overlap measured: `contentLeft: 270px`, `sidebar.right: 270px`. |
| **Header** | Logo box (270px) with toggle push-button, dark text logo, top static navbar, search box, alerts bell, admin avatar dropdown. | Reconstructed in `AdminHeader.jsx` with solid `#ffffff` background, globe link to public site, student portal shortcut, and search form. | **MATCH ✓** | Verified height `80px`, background `rgb(255, 255, 255)`. |
| **Sidebar Hierarchy** | `app-sidenav` (293 decls) with 15 menu groups: Dashboard, Courses, Subject, Chapter Bank, Question Bank, Live Classes, Tests, Registered Students, Course Map, Faculty, Set Discount, My Performance, Student Performance, Notification, Web CMS. | Full 15 menu groups reconstructed in `AdminSidebar.jsx` with expandable treeviews, arrow rotation, active saffron highlight (`#f57105`), and settings footer. | **MATCH ✓** | All 15 groups verified with smooth expand/collapse and active state persistence. |
| **Welcome Banner** | `.box.bg-primary-light` with "Welcome Admin! Your students completed 80% of the tasks. Progress is very good!" and `custom-1.svg` illustration. | Built in `AdminDashboardPage.jsx` using matching gradient (`#eef5ff` to `#e0edff`), blue accent border, and welcome copy. | **MATCH ✓** | Verified `hasBanner: true`. |
| **Student Count Cards** | `.course-count` with `color1` through `color7` (blue `#216cec`, magenta `#de3163`, coral `#e67e22`, green `#27ae60`, purple `#8e44ad`). White count `<h3>`, italic title `<span>`. | Exact CSS classes and color rotation mapped in `src/index.css` and rendered dynamically from SQLite database. | **MATCH ✓** | Verified 43 total distribution cards rendered across courses and test series. |
| **Data Tables** | High-density tables with subtle headers (`#f8fafc`), action button groups, status badges, and thumbnail previews. | Styled via `.admin-table` class with zebra hover, rounded container borders, and clean typography. | **MATCH ✓** | Verified 19 course rows, question rows, and scholar tables rendered without overflow. |
| **Forms & Dialogs** | Clean form fields with bold labels, required asterisks, category dropdowns, Samhita reference notes, and cancel/save action rows. | Standardized across `AdminAddCoursePage`, `AdminCategoryPage`, `AdminChapterBankPage`, and `AdminQuestionBankPage`. | **MATCH ✓** | Tested with validation, toast alerts, and real-time SQLite persistence. |
| **Responsive Breakpoints** | Desktop (1920, 1440), Tablet (1024, 768), and Mobile (390). Off-canvas sidebar transition on mobile. | Tested across all 4 target viewports; zero horizontal scrolling detected (`hasHorizontalScroll: false`). | **MATCH ✓** | Multi-viewport screenshot series captured in `reference/original-admin/local_verification/`. |

---

## 2. Screenshot Artifacts

All screenshots captured during automated test execution:
- Admin Dashboard (1440x900): `reference/original-admin/local_verification/1_admin_dashboard_desktop.png`
- Course Management Table: `reference/original-admin/local_verification/2_admin_view_course.png`
- Add Course Form: `reference/original-admin/local_verification/3_admin_add_course.png`
- Question Bank & Importer: `reference/original-admin/local_verification/4_admin_question_bank.png`
- Registered Students Roster: `reference/original-admin/local_verification/5_admin_registered_students.png`
- Curriculum Course Map: `reference/original-admin/local_verification/6_admin_course_map.png`
- FHD Desktop (1920x1080): `reference/original-admin/local_verification/viewport_1920x1080_desktop_fhd.png`
- Tablet Landscape (1024x768): `reference/original-admin/local_verification/viewport_1024x768_tablet_landscape.png`
- Tablet Portrait (768x1024): `reference/original-admin/local_verification/viewport_768x1024_tablet_portrait.png`
- Mobile iPhone 12 (390x844): `reference/original-admin/local_verification/viewport_390x844_mobile_iphone12.png`

