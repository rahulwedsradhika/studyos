# PRATYAKSH AYURVED — ADMIN PANEL UI/UX AUDIT REPORT
**Document Reference:** `ADMIN_UI_UX_AUDIT.md`  
**Date:** November 14, 2026  
**Auditor:** Senior Product Designer & Design Systems Specialist  
**Target:** Admin Management Panel (`/#/admin/*`) vs. Student Platform (`/#/*`)  

---

## 1. Executive Summary

A comprehensive visual, architectural, and computed-style audit was conducted comparing the existing admin management panel (`/#/admin/*`) against the canonical Pratyaksh Ayurved student-facing application (`/#/*`).

### The Core Problem
The current admin panel was constructed as an isolated, dark-themed "botanical green" template (`#0E1310` canvas, `#132A13` dark green sidebar, `#1B4332` buttons, heavy 800-weight `Rubik` headings). This creates an extreme visual disconnect from the actual Pratyaksh Ayurved student application, which is built on an elegant, warm editorial design system inspired by Apple and Claude (warm ivory `#F8F7F4` canvas, soft cream `#F4F1EB` sidebar, crisp `#FFFEFC` card surfaces, royal blue `#1E40AF` action CTAs, subtle terracotta `#A9442F` accents, and refined `Inter` typography).

**Conclusion:** The admin panel must be completely rebuilt on the canonical Pratyaksh Ayurved student design tokens, defaulting to the warm light theme by default, while supporting the Obsidian dark theme cleanly through inherited semantic variables.

---

## 2. Screens Inspected Across 7 Viewports

Visual captures were executed at all required screen widths:
- **1920 × 1080** (Desktop Ultrawide)
- **1440 × 900** (Standard Laptop)
- **1024 × 768** (Tablet Landscape)
- **768 × 1024** (Tablet Portrait)
- **430 × 932** (Large Phone - iPhone Pro Max)
- **390 × 844** (Standard Phone - iPhone 14/15)
- **375 × 812** (Compact Phone - iPhone Mini)

### Inspected Student Screens:
1. `/#/` — Public Warm Editorial Homepage & Navigation
2. `/#/login` — Student Classroom Sign In
3. `/#/register` — Student Registration & Verification
4. `/#/onboarding` — Membership Selection Funnel (Pricing tiers)
5. `/#/onboarding?step=4` — Dual-Provider Checkout (UPI QR & Gateway)
6. `/#/app` — Student Learning Dashboard (App Shell & Sidebar)
7. `/#/student/membership` — Active Subscription & Receipt Hub

### Inspected Admin Screens:
1. `/#/admin/login` — Admin Role Authentication
2. `/#/admin/dashboard` — Executive KPI & Revenue Overview
3. `/#/admin/students` — Student Directory & Manual Enrollment
4. `/#/admin/plans` — Membership Plan Tier Management
5. `/#/admin/payments` — Merchant UPI & Gateway Settings
6. `/#/admin/reconciliation` — Payment Reconciliation Queue
7. `/#/admin/bank-email` — Bank Email Monitor & Alert Poller
8. `/#/admin/supabase` — Supabase Integration & RLS Hub
9. `/#/admin/reports` — Financial Ledger & Notification Audit

---

## 3. Discovered Design Tokens (Student Source of Truth)

The student application establishes clear semantic design tokens in `src/styles/theme.css`:

### Color Palette

| Token | Student Light (Default) | Student Dark | Usage |
|---|---|---|---|
| `--bg-canvas` | `#F8F7F4` (Warm Alabaster) | `#151617` (Obsidian) | Full page background |
| `--bg-sidebar` | `#F4F1EB` (Soft Cream Parchment) | `#1B1C1D` (Refined Charcoal) | Left navigation sidebar |
| `--bg-surface` / `--bg-card` | `#FFFEFC` (Crisp Off-White) | `#222426` (Card Slate) | Primary card & table container |
| `--bg-subtle` | `#F0EEE9` | `#2A2C2E` | Table header, subtle pill |
| `--bg-subtle-hover` | `#E9E5DE` | `#343638` | Row hover, nav hover |
| `--border-subtle` | `#E5E0D9` | `#36383A` | Card borders, dividers |
| `--border-strong` | `#CFC8BE` | `#505254` | Active borders, input borders |
| `--text-primary` | `#211F1C` (Soft Charcoal) | `#F8F6F2` (Off-white) | Primary headings & text |
| `--text-secondary` | `#504B46` | `#D5D0C7` | Labels, descriptions |
| `--text-muted` | `#625A52` | `#BCB6AC` | Timestamps, helper text |
| `--button-primary-bg` | `#1E40AF` (Royal Blue) | `#2563EB` (Cobalt) | Primary CTA buttons |
| `--button-primary-hover`| `#1D4ED8` | `#3B82F6` | Primary hover |
| `--button-secondary-bg`| `#FFFFFF` (Bordered White) | `#FFFFFF` | Secondary actions |
| `--brand-terracotta` | `#A9442F` (Muted Brick) | `#F0A581` | Accent badges, subtle highlights |

### Typography Hierarchy

- **Font Family:** `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Headings:**
  - Page Title: `1.45rem` – `1.65rem` (`24px`–`26px`), `font-weight: 700`, line-height `1.25`
  - Section Title: `1.15rem` – `1.25rem` (`18px`–`20px`), `font-weight: 600`
  - Card Heading: `0.95rem` – `1.05rem` (`15px`–`17px`), `font-weight: 600`
- **Body & Data:**
  - Body Text: `0.88rem` – `0.92rem` (`14px`–`15px`), `font-weight: 400`
  - Table Header: `0.75rem` (`12px`), `font-weight: 600`, letter-spacing `0.04em`, uppercase
  - Table Data: `0.85rem` (`13.5px`), `font-weight: 500`
  - Badges & Pills: `0.72rem` – `0.78rem`, `font-weight: 600`, border-radius `9999px`

### Shadows & Radii
- **Radii:** Inputs & Badges `8px`; Buttons `9999px` (pills) or `10px`; Cards `14px`–`16px`
- **Shadows:** Soft ambient `0 2px 8px rgba(32, 32, 32, 0.04)`, `0 8px 24px rgba(32, 32, 32, 0.06)`

---

## 4. Current Admin Design Inconsistencies & Flaws

| Dimension | Current Admin Panel | Student App (Target Standard) | Severity |
|---|---|---|---|
| **Theme / Canvas** | `#0E1310` pitch-dark green / `#132A13` dark green | `#F8F7F4` warm ivory / `#151617` obsidian | **Critical** |
| **Sidebar** | Harsh dark green `#132A13`, oversized icons, feels like an alien dashboard | `#F4F1EB` warm sidebar with subtle borders, clean icons, refined branding | **Critical** |
| **Typography** | `Rubik, sans-serif` with bulky 800 weight and excessive shadows | `Inter` with 500/600/700 weights, clean letter spacing, zero shadow blur | **High** |
| **Buttons** | Deep botanical green `#1B4332` and bright gold `#FCD82E` | Royal Blue `#1E40AF` primary, clean white secondary with `#E5E0D9` border | **High** |
| **Tables** | Tight, dark borders, dark row stripes, low contrast cell values | Crisp white `#FFFEFC` container, subtle `#E5E0D9` dividers, ample padding | **High** |
| **Membership Plans** | Heavy dark cards with unbalanced heights and empty spacing | Identical to student pricing cards (`WarmPricingSection.jsx`) | **High** |
| **Reconciliation** | Dense technical monolithic table with cramped cells | Summary cards + clean tabs + structured Side-by-Side Review Drawer | **Medium** |
| **Bank Email** | Confusing mix of connection, rules, and simulator in one messy view | Tabbed / structured view: Connection Card, Sender Rules Table, Sandbox in Dev Drawer | **Medium** |
| **Supabase Hub** | Overwhelming terminal-like warnings and unformatted dumps | Clean system health card, connection status, masked keys, expandable RLS table | **Medium** |
| **Mobile UX** | Merely compresses sidebar, cramped table headers, overflowing text | Clean mobile drawer, stacked KPI cards, touch-friendly rows, horizontal table scroll container | **Critical** |

---

## 5. Reusable Components to Retain vs. Replace

### Retain & Refactor:
1. `AdminAuthContext.jsx` — Authentication, session tokens, permissions check (`hasPermission`)
2. `server/adminRoutes.js` — All 20+ tested REST endpoints (Analytics, Students, Plans, Payments, Reconciliation, Email, Supabase, Reports)
3. `server/db.js` — All SQLite queries, audit logs, non-destructive migration tables
4. State management & API hooks within each admin page

### Replace & Redesign:
1. `src/styles/adminDesignSystem.css` — **Complete overhaul**: Replace all green/gold tokens with student theme variables (`--bg-canvas`, `--bg-sidebar`, `--bg-surface`, `--text-primary`, `--button-primary-bg`, `--border-subtle`).
2. `src/components/admin/AdminProtectedLayout.jsx` — **Rebuild**: Create a clean, elegant sidebar matching student app navigation styling with Pratyaksh logo, compact header, breadcrumbs, search, notification drawer, and mobile sheet.
3. Page Views:
   - `AdminDashboardOverview.jsx`: Clean executive KPI cards, refined line chart, tier distribution, clean orders table.
   - `AdminStudentDirectory.jsx`: Search, filters, polished data table, Add Student modal, student profile drawer.
   - `AdminMembershipPlans.jsx`: Pricing cards matching student membership cards + edit drawer + price history ledger.
   - `AdminPaymentSettings.jsx`: Clean settings layout (Identity, Checkout Branding, QR Preview, Gateway).
   - `AdminPaymentReconciliation.jsx`: Tabs (Pending, Unmatched, Verified), side-by-side claim vs bank evidence comparison drawer.
   - `AdminBankEmailMonitor.jsx`: Connection health card, sender rules list, clean alerts feed, sandboxed simulator.
   - `AdminSupabaseDiagnostics.jsx`: High-level connection status, honest cloud vs local indicator, expandable RLS diagnostics.
   - `AdminReportsAndExports.jsx`: Summary stats, transaction ledger, CSV download, notifications in secondary tab.
   - `AdminLoginPage.jsx`: Clean sign-in page matching student login layout.

---

## 6. Accessibility & Responsiveness Risks

1. **Contrast:** Dark green buttons on dark green cards failed WCAG AA (< 3.2:1). Replacing with Royal Blue `#1E40AF` on `#FFFFFF` gives 8.4:1 contrast.
2. **Touch Targets:** Navigation items and table action buttons must have minimum `40px` tap targets on mobile.
3. **Viewport Overflow:** Tables must be enclosed in `.admin-table-responsive` with sticky headers and smooth horizontal scrolling so phones never exhibit horizontal body shift.
4. **Data Accuracy:** Total students metric (39) vs matching active filters must be clearly annotated with active filter context to prevent admin confusion.

---

*End of Audit Report. Proceed to `ADMIN_REDESIGN_PLAN.md`.*

