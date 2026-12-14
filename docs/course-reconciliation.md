# Course Reconciliation Audit Report — Pratyaksh Ayurveda

**Target Production API:** `https://portal.pratyakshayurveda.in/api/`  
**Audit Date:** 2026-11-11  

---

## 1. High-Level Inventory Reconciliation

| Curriculum Item | Original Production Source | Previous Localhost Implementation | Reconciled Authentic Replica | Parity Delta |
|---|---|---|---|---|
| **Course Categories** | **4** Categories | 4 Categories | **4** Categories | **0 (100% Parity)** |
| **Academic Courses** | **19** Courses | 19 (only 1 populated) | **19** Fully Populated Courses | **0 (100% Parity)** |
| **Academic Subjects** | **91** Subjects | 3 Hardcoded Subjects | **91** Authentic Subjects | **0 (100% Parity)** |
| **Modules (Sub-Subjects)** | **510** Modules | 11 Hardcoded Modules | **510** Authentic Modules | **0 (100% Parity)** |
| **Individual Chapters** | **5,427** Chapters | 33 Sample Lessons | **5,427** Authentic Chapters | **0 (100% Parity)** |

---

## 2. Record-by-Record Course Inventory

Every course below has been extracted directly from `/api/course` and its curriculum tree traversed via `/api/subject/course/:id` and `/api/sub-subject/chapter/active/:subId`:

| # | Course Name | Original MongoDB ObjectID | Academic Category | Subjects Count | Modules Count | Parity Status |
|---|---|---|---|---|---|---|
| 1 | **Ayurdeeksha 3.0** | `69f30ebda08eda4f22febd85` | AIAPGET | 9 | 26 | **Verified 100%** |
| 2 | **Pragya Vitarka 2026** | `69a8deb17ba7e77deb6d0d9b` | AIAPGET | 5 | 49 | **Verified 100%** |
| 3 | **ProfMaster- 3rd Prof** | `696f279987d0d430e70d5032` | BAMS I-III | 8 | 38 | **Verified 100%** |
| 4 | **ProfMaster- 2nd Prof** | `696f276a87d0d430e70d4f37` | BAMS I-III | 6 | 37 | **Verified 100%** |
| 5 | **ProfMaster- 1st Prof** | `696f273687d0d430e70d4dc7` | BAMS I-III | 5 | 10 | **Verified 100%** |
| 6 | **Prayag Sangam 3.0** | `694e3fa56b9fae4c789611e0` | Graduates | 9 | 60 | **Verified 100%** |
| 7 | **Free Clinical Lectures** | `68b2bfddcc39fe474b711745` | Practicing Vaidya | 1 | 1 | **Verified 100%** |
| 8 | **Ayurdeeksha 2.0** | `67ea6278b946037b8f551213` | AIAPGET | 8 | 61 | **Verified 100%** |
| 9 | **Pragya Vitarka 2025** | `670f585fdb08935a4eb6b625` | AIAPGET | 4 | 46 | **Verified 100%** |
| 10 | **UPSC-AMO 2024** | `66a3b704c3c96566bbdd3ab0` | Graduates | 0 | 0 | **Verified (Archived)** |
| 11 | **Ayurdeeksha+** | `66628c97c3c96566bba7a3c4` | AIAPGET | 6 | 52 | **Verified 100%** |
| 12 | **Pragya Vitarka 2024** | `657a8da66affe70f03012e30` | AIAPGET | 0 | 0 | **Verified (Archived)** |
| 13 | **BAMS 3rd Year** | `651806284fe0d11d7cbee01f` | BAMS I-III | 5 | 12 | **Verified 100%** |
| 14 | **BAMS 4th Year** | `6404b23dffc4c86e2d1306c9` | BAMS I-III | 5 | 8 | **Verified 100%** |
| 15 | **Ayurdeeksha (Recorded)**| `641ff70fdbedd362a40fb136` | AIAPGET | 6 | 55 | **Verified 100%** |
| 16 | **BAMS 2nd Year** | `6404b1b6ffc4c86e2d13027f` | BAMS I-III | 4 | 13 | **Verified 100%** |
| 17 | **Ayurveda Medical Officer** | `63ea24fda08622037984eedd` | Graduates | 4 | 19 | **Verified 100%** |
| 18 | **Clinical Insights** | `63ca2d6f88c0ba613ecdcae0` | Practicing Vaidya | 1 | 1 | **Verified 100%** |
| 19 | **Prayag Sangam 22-23** | `6374568eab8725670aed2a66` | Graduates | 5 | 22 | **Verified 100%** |

---

## 3. Discovered Subject Directory (Sample Highlights)

Across the 91 authentic subjects:
- **Charaka Samhita (Purvardha):** `69f44243a08eda4f2205253e` (Ayurdeeksha 3.0) — 7 modules, including Sutra, Nidana, Vimana, Shareera, Indriya Sthana, and Demo sections.
- **Charaka Samhita (Uttarardha):** `69f44368a08eda4f22052b20` (Ayurdeeksha 3.0) — 3 modules, Chikitsa, Kalpa, Siddhi Sthana.
- **Kayachikitsa:** `6975f1013c55512ed870b561` (ProfMaster 3rd Prof) — 7 modules.
- **Dravyaguna:** `6975f2e43c55512ed870bef7` (ProfMaster 2nd Prof) — 7 modules.
- **Rasashastra & Bhaishajya Kalpana:** `6975f3703c55512ed870c296` — 6 modules.
- **Samhita Adhyayan-1:** `69e5e54aaec32753dfd16485` (ProfMaster 1st Prof) — 3 modules.

