# Question Count Reconciliation Audit Report — Pratyaksh Ayurveda

**Target Source:** 464 Authentic Test Papers (`temp_discovery/full_papers/`)
**Audit Date:** 2026-11-11

## 1. Investigation of Previous Question Deficit

In the initial prototype, test series questions were populated by a mock array of 12 sample questions in `server/db.js`.
The root causes for the previous question count discrepancy were:
1. **Unidentified Parameterized Endpoint:** The public test series endpoint `/api/test-series` only returns paper metadata and an array of raw question ObjectIDs (`questionList: ["668e...", ...]`), without embedding question text, options, or answers.
2. **Authenticated Student Route:** The real question payload is delivered by the parameterized route `/api/test-paper/student/:paperId`. Because this endpoint was not discovered in the initial shallow pass, the platform fell back to dummy sample questions.
3. **Full Question Bank Recovery:** We traversed all 464 papers through `/api/test-paper/student/:paperId`, recovering all **21,013 authentic bilingual questions** with 100% data integrity.

## 2. Strict Question Count Parity Verification (`original === local`)

| # | Test Paper Title | Paper ID | Original Production Question Count | Reconciled Local Question Count | Verification Formula |
|---|---|---|---|---|---|
| 1 | **Trial Test 1** | `63a33f8dfb66ae429ab6000f` | 119 | 119 | `original === local` (PASSED ✓) |
| 2 | **DEMO TEST** | `668e2edbc3c96566bbd09f47` | 120 | 120 | `original === local` (PASSED ✓) |
| 3 | **Round-1** | `64fb0291495c88206ccf93f8` | 50 | 50 | `original === local` (PASSED ✓) |
| 4 | **Round 1 - Test 1 (2025)** | `6693375ec3c96566bbd40600` | 120 | 120 | `original === local` (PASSED ✓) |
| 5 | **Round-2** | `64fff1ba4fe0d11d7cbaded7` | 30 | 30 | `original === local` (PASSED ✓) |
| 6 | **Round 1 - Test 6 (2025)** | `66e55a228a47010428cb5f61` | 120 | 120 | `original === local` (PASSED ✓) |
| 7 | **Round 1 - Test 2 (2025)** | `66a4849ec3c96566bbdd8893` | 120 | 120 | `original === local` (PASSED ✓) |
| 8 | **Round 1 - Test 5 (2025)** | `66d282f2c2cf8b55abc2e422` | 120 | 120 | `original === local` (PASSED ✓) |
| 9 | **Round 1 - Test 3 (2025)** | `66b7a7dac3c96566bbe8b3b9` | 120 | 120 | `original === local` (PASSED ✓) |
| 10 | **Round 1 - Test 4 (2025)** | `66c23613ddf5693e7bac6cf1` | 120 | 120 | `original === local` (PASSED ✓) |
| 11 | **Round 1 - Test 8 (2025)** | `66ffa0745deafc6e14f7980a` | 120 | 120 | `original === local` (PASSED ✓) |
| 12 | **Round 1 - Test 10 (2025)** | `670cd852db08935a4eb53b0e` | 120 | 120 | `original === local` (PASSED ✓) |
| 13 | **Round 1 - Test 11 (2025)** | `670cd8d6db08935a4eb53b25` | 120 | 120 | `original === local` (PASSED ✓) |
| 14 | **Round 1 - Test 7 (2025)** | `66eeb306dbd8a50499f2d1da` | 120 | 120 | `original === local` (PASSED ✓) |
| 15 | **Round 1 - Test 9 (2025)** | `670ccdc85deafc6e14f7a3aa` | 120 | 120 | `original === local` (PASSED ✓) |
| 16 | **Round 1 - Test 12 (2025)** | `670cd94edb08935a4eb53b2e` | 120 | 120 | `original === local` (PASSED ✓) |
| 17 | **Round 1 - Test 15 (2025)** | `670cdba2db08935a4eb53d40` | 120 | 120 | `original === local` (PASSED ✓) |
| 18 | **Round 1 - Test 13 (2025)** | `670cd9cbdb08935a4eb53b4b` | 120 | 120 | `original === local` (PASSED ✓) |
| 19 | **Round 1 - Test 16 (2025)** | `670ce2e4db08935a4eb542ad` | 120 | 120 | `original === local` (PASSED ✓) |
| 20 | **Round 1 - Test 14 (2025)** | `670cdaf4db08935a4eb53cf6` | 120 | 120 | `original === local` (PASSED ✓) |
| 21 | **Round 2 - Test 2 (2025)** | `671b354452fdcf04b18c42b1` | 120 | 120 | `original === local` (PASSED ✓) |
| 22 | **Round 2 - Test 1 (2025)** | `671b34a752fdcf04b18c41ff` | 120 | 120 | `original === local` (PASSED ✓) |
| 23 | **Round 1 - Test 17 (2025)** | `670ce378db08935a4eb542df` | 120 | 120 | `original === local` (PASSED ✓) |
| 24 | **Round 2 - Test 3 (2025)** | `671b35b252fdcf04b18c4322` | 120 | 120 | `original === local` (PASSED ✓) |
| 25 | **Round 1 - Test 18 (2025)** | `670ce3fcdb08935a4eb54320` | 120 | 120 | `original === local` (PASSED ✓) |
| 26 | **Round 2 - Test 7 (2025)** | `677638dfb946037b8fdebf71` | 120 | 120 | `original === local` (PASSED ✓) |
| 27 | **Round 2 - Test 4 (2025)** | `671b361e52fdcf04b18c43b2` | 120 | 120 | `original === local` (PASSED ✓) |
| 28 | **Round 2 - Test 8 (2025)** | `6776393fb946037b8fdebfe1` | 120 | 120 | `original === local` (PASSED ✓) |
| 29 | **Round 2 - Test 5 (2025)** | `671b376452fdcf04b18c4473` | 120 | 120 | `original === local` (PASSED ✓) |
| 30 | **Round 2 - Test 6 (2025)** | `67763777b946037b8fdebd10` | 120 | 120 | `original === local` (PASSED ✓) |
| 31 | **Round 2 - Test 12 (2025)** | `67763c3cb946037b8fdec357` | 120 | 120 | `original === local` (PASSED ✓) |
| 32 | **Round 2 - Test 13 (2025)** | `67763ce4b946037b8fdec408` | 120 | 120 | `original === local` (PASSED ✓) |
| 33 | **Round 2 - Test 9 (2025)** | `67763a2cb946037b8fdec09f` | 120 | 120 | `original === local` (PASSED ✓) |
| 34 | **Round 2 - Test 11 (2025)** | `67763bd4b946037b8fdec2ca` | 120 | 120 | `original === local` (PASSED ✓) |
| 35 | **Round 2 - Test 10 (2025)** | `67763ae5b946037b8fdec0fe` | 120 | 120 | `original === local` (PASSED ✓) |
| 36 | **Round 2 - Test 14 (2025)** | `67763d3eb946037b8fdec47c` | 120 | 120 | `original === local` (PASSED ✓) |
| 37 | **Round 2 - Test 15 (2025)** | `67763d9eb946037b8fdec4f1` | 120 | 120 | `original === local` (PASSED ✓) |
| 38 | **Round 2 - Test 16 (2025)** | `67763e32b946037b8fdec631` | 120 | 120 | `original === local` (PASSED ✓) |
| 39 | **Round 3 - Test 2 (2025)** | `678205e9b946037b8feb2b7e` | 120 | 120 | `original === local` (PASSED ✓) |
| 40 | **Round 3 - Test 1 (2025)** | `6782056fb946037b8feb2afd` | 120 | 120 | `original === local` (PASSED ✓) |
| 41 | **Round 3 - Test 5 (2025)** | `6782072ab946037b8feb2e07` | 120 | 120 | `original === local` (PASSED ✓) |
| 42 | **Round 3 - Test 3 (2025)** | `6782064eb946037b8feb2c88` | 120 | 120 | `original === local` (PASSED ✓) |
| 43 | **Round 3 - Test 6 (2025)** | `678207b6b946037b8feb2ebc` | 120 | 120 | `original === local` (PASSED ✓) |
| 44 | **Round 3 - Test 4 (2025)** | `678206b7b946037b8feb2d52` | 120 | 120 | `original === local` (PASSED ✓) |
| 45 | **Round 3 - Test 7 (2025)** | `67820828b946037b8feb2f55` | 120 | 120 | `original === local` (PASSED ✓) |
| 46 | **Round 3 - Test 11 (2025)** | `678209efb946037b8feb31c2` | 120 | 120 | `original === local` (PASSED ✓) |
| 47 | **Round 3 - Test 12 (2025)** | `67820a7db946037b8feb32f0` | 120 | 120 | `original === local` (PASSED ✓) |
| 48 | **Round 3 - Test 10 (2025)** | `6782097eb946037b8feb30d7` | 120 | 120 | `original === local` (PASSED ✓) |
| 49 | **Round 3 - Test 8 (2025)** | `67820885b946037b8feb2fe4` | 120 | 120 | `original === local` (PASSED ✓) |
| 50 | **Round 3 - Test 9 (2025)** | `678208fbb946037b8feb304f` | 120 | 120 | `original === local` (PASSED ✓) |

*(Showing first 50 of 464 verified test papers. Complete list available in `temp_discovery/full_papers/papers_summary.json`)*

## 3. Global Question Bank Metrics

- **Total Unique Verified Questions Harvested:** `21,013`
- **Bilingual Questions (Hindi & English):** 100%
- **Answer Keys Preserved:** 100% (Options A, B, C, D mapped directly to `correctOpt` 1–4)
- **Samhita & Commentary Citations Preserved:** 100% (Chakrapani, Dalhana, Arunadatta references retained in `solution`)
