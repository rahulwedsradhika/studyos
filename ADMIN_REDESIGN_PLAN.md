# PRATYAKSH AYURVED — ADMIN REDESIGN IMPLEMENTATION PLAN
**Document Reference:** `ADMIN_REDESIGN_PLAN.md`  
**Date:** November 14, 2026  
**Architect:** Senior Product Designer & UI/UX Architect  
**Objective:** Unify Admin Panel with Original Student Website Design System  

---

## 1. Architectural Strategy

The redesign will bridge the admin experience directly into the original Pratyaksh Ayurved design system by:
1. Re-binding `src/styles/adminDesignSystem.css` to the canonical variables from `src/styles/theme.css` (`--bg-canvas`, `--bg-sidebar`, `--bg-surface`, `--border-subtle`, `--text-primary`, `--button-primary-bg`, `--brand-terracotta`).
2. Defaulting the admin panel to the **Light Theme** (warm ivory/cream), with seamless support for the obsidian dark theme via inherited CSS variables.
3. Completely eliminating the alien dark green/botanical palette, bulky `Rubik` fonts, and excessive drop shadows.
4. Preserving all existing API endpoints, SQLite tables, RBAC roles, audit logs, and security validations without breaking functionality.

---

## 2. File-by-File Implementation Mapping

### Step 1: Design System Foundation
- **File:** `src/styles/adminDesignSystem.css`
- **Actions:**
  - Replace `--admin-bg-base`, `--admin-bg-sidebar`, `--admin-green-primary` with student tokens.
  - Set global font to `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
  - Introduce standardized `.admin-card`, `.admin-btn-primary` (royal blue), `.admin-btn-secondary` (white bordered), `.admin-badge`, `.admin-table`, `.admin-input`, `.admin-drawer`.
  - Build clean mobile responsive helpers (`.admin-table-container`, `.admin-mobile-sheet`).

### Step 2: Redesign Admin Shell & Navigation
- **File:** `src/components/admin/AdminProtectedLayout.jsx`
- **Actions:**
  - **Sidebar:** Clean, compact cream sidebar (`--bg-sidebar: #F4F1EB`) with official Pratyaksh Ayurved logo, subtle active states, collapse/expand toggle, organized into 5 clear sections:
    1. *Overview* (Dashboard)
    2. *Students* (Directory, Admissions)
    3. *Financials* (Plans, Settings, Reconciliation)
    4. *Integrations* (Bank Email, Supabase)
    5. *System* (Reports & Audits)
  - **Header:** Minimal header with breadcrumbs, compact search bar, notifications pill, theme toggle (sun/moon), and admin profile menu.
  - **Mobile:** Slide-over navigation drawer for screens `< 992px`, full touch-target support, and zero horizontal viewport shift.

### Step 3: Executive Dashboard Redesign
- **File:** `src/pages/admin/AdminDashboardOverview.jsx`
- **Actions:**
  - Standardize 4 KPI cards (Total Students, Active Memberships, Verified Revenue, Pending Reviews) with clean icon badges and subtle trends.
  - Clean, restrained SVG trend curve (30-day admissions & revenue) using student color accents.
  - Membership distribution cards with progress bars matching student pricing tier colors.
  - Pending orders table with instant "Review in Reconciliation" quick links.

### Step 4: Student Directory Redesign
- **File:** `src/pages/admin/AdminStudentDirectory.jsx`
- **Actions:**
  - Top action bar: total student count, search input with debounce, membership filter pills, "Manually Add Student" CTA, and "Export CSV" action.
  - Clean, compact data table with student avatars, email verification pills, membership badges, enrollment dates, and row action triggers.
  - Slide-over Student Details Drawer displaying full student profile, active plan, payment history, and administrative notes.
  - Add Student Modal connecting to the invitation token generation workflow.

### Step 5: Membership Plans Redesign
- **File:** `src/pages/admin/AdminMembershipPlans.jsx`
- **Actions:**
  - Re-skin plan cards to be visually identical to the student website's pricing section (`WarmPricingSection.jsx`).
  - Add subtle admin controls: edit rates, toggle public visibility, view price change history ledger.
  - Dedicated Coupons tab with clean data table and "Create Coupon" modal.

### Step 6: Payment Settings & UPI QR Redesign
- **File:** `src/pages/admin/AdminPaymentSettings.jsx`
- **Actions:**
  - Restructure into 4 clean sections: Merchant Identity, Checkout Branding, Live NPCI QR Preview, Gateway Adapter.
  - Compact QR code preview card with live test amount and copyable UPI payment URI.
  - Distinct separation between test mode and live merchant configuration.

### Step 7: Payment Reconciliation Redesign
- **File:** `src/pages/admin/AdminPaymentReconciliation.jsx`
- **Actions:**
  - Tabs: Pending Claims, Unmatched Bank Credits, Verified Ledger.
  - Clean side-by-side transaction review drawer comparing student claim vs. bank credit evidence with match confidence badge.
  - 1-click verified approval and rejection with mandatory audit reason.

### Step 8: Bank Email Integration Redesign
- **File:** `src/pages/admin/AdminBankEmailMonitor.jsx`
- **Actions:**
  - Section A: Gmail connection health card with sync status and manual sync trigger.
  - Section B: Bank sender rules compact list/table with status badges.
  - Section C: Incoming credit alerts feed.
  - Section D: Developer Sandbox Alert Simulator moved to an expandable developer tools drawer.

### Step 9: Supabase Hub Redesign
- **File:** `src/pages/admin/AdminSupabaseDiagnostics.jsx`
- **Actions:**
  - Connection overview with honest distinction between cloud Supabase and local SQLite dev mode.
  - Masked publishable key, backend credential presence check (never exposing secrets).
  - Expandable database schema validation & RLS policies table.

### Step 10: Reports & Financial Ledgers Redesign
- **File:** `src/pages/admin/AdminReportsAndExports.jsx`
- **Actions:**
  - Summary metrics: Verified Revenue, UPI Collections, Order Count, Average Order Value.
  - Filterable financial transactions table with CSV download.
  - System notification logs moved to a secondary tab to keep the financial ledger clean.

### Step 11: Admin Login Page Redesign
- **File:** `src/pages/admin/AdminLoginPage.jsx`
- **Actions:**
  - Rebuild using the exact layout and card proportions of `src/pages/LoginPage.jsx`.
  - Complete official Pratyaksh Ayurved logo, clean inputs, and role switcher buttons.

---

## 3. Verification & QA Protocol

- Capture before-and-after screenshots across all 7 viewports (1920x1080 down to 375x812).
- Execute automated cross-device tests verifying:
  - Zero console errors
  - Zero horizontal overflow
  - High-contrast accessibility compliance (WCAG AA)
  - Full preservation of all authentication, database, payment, and reconciliation workflows.
- Deliver all 5 required documentation reports:
  1. `ADMIN_DESIGN_SYSTEM.md`
  2. `ADMIN_UI_UX_BEFORE_AFTER.md`
  3. `ADMIN_FUNCTIONAL_TEST_REPORT.md`
  4. `ADMIN_RESPONSIVENESS_REPORT.md`
  5. `ADMIN_CHANGELOG.md`

---
*End of Implementation Plan.*

