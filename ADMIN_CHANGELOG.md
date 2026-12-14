# Pratyaksh Ayurved — Admin Panel Changelog

## Release Version: v3.2.0 — Razorpay Official Payment Gateway Integration & Admin Panel Clean-Up
**Release Date:** November 16, 2026  
**Git Branch:** `feature/admin-panel-and-payment-management`

---

### 1. Razorpay Official Payment Gateway Transition
- **Dropped Email Parser & Manual Bank Email Reconciliation:**
  - Completely eliminated the fragile bank email listener, Gmail OAuth webhook poller, and manual 12-digit UTR bank claim matching pipeline.
  - Removed obsolete `AdminBankEmailMonitor.jsx` and associated routes `/admin/integrations/bank-email`.
  - Dropped "Unmatched Bank Credits (Emails)" tab from `AdminPaymentReconciliation.jsx`.
- **Created Dedicated Payment Gateway Admin Module (`src/pages/admin/AdminPaymentGateway.jsx`):**
  - Built a dedicated **Payment Gateway** page at `/admin/payments/gateway` accessible from the sidebar.
  - **API Credentials & Modes:** Real-time management of Razorpay Key ID (`rzp_test_...` / `rzp_live_...`), masked Key Secret (HMAC-SHA256), and Webhook Secret.
  - **Environment Mode Switcher:** Toggle between Test Sandbox and Live Production mode with instant visual indicator badges.
  - **Connection Diagnostics:** One-click "Test Connection" diagnostic tool testing key formats, HMAC SHA-256 calculation, and server roundtrip latency.
  - **Webhook Telemetry & Endpoints:** Dedicated Webhook URL generator (`https://api.pratyakshayurveda.com/api/payment/razorpay/webhook`) with copy-to-clipboard button and required event specifications (`order.paid`, `payment.captured`, `payment.failed`, `refund.processed`).
  - **Checkout Customization:** Enabled channels checklist (UPI, Cards, NetBanking, Wallets), merchant display branding, and automatic membership activation rules.
  - **Live Gateway Transaction Ledger:** Live table streaming all Razorpay orders with status badges, order IDs, payment IDs, and student details.

### 2. Student-Facing Checkout Overhaul
- **Modernized Onboarding Payment Step (`src/pages/OnboardingPage.jsx`):**
  - Removed static QR code images, manual 12-digit UTR text inputs, and "submit claim / check bank email" delays.
  - Implemented dynamic **Razorpay Checkout SDK** (`https://checkout.razorpay.com/v1/checkout.js`).
  - Standardized payment flow: `/api/payment/razorpay/create-order` creates order in paise, opens official Razorpay Checkout modal with prefilled scholar details.
  - On verified completion, calls `/api/payment/razorpay/verify` with HMAC SHA-256 signature verification, immediately unlocks membership access, and transitions to `/app` (Student Classroom).
  - Included fallback sandbox simulator for zero-risk local testing.
- **Renewals & Upgrades (`src/pages/StudentMembershipPage.jsx`):**
  - Updated "Renew / Upgrade Membership" flow to use the official Razorpay Checkout modal with atomic calendar extension.

### 3. Backend Endpoints & Database Architecture
- **Added Official Razorpay Endpoints (`server/index.js`):**
  - `GET /api/payment/razorpay/config`: Public checkout credentials and branding.
  - `POST /api/payment/razorpay/create-order`: Server-side authoritative order generation with coupon discount calculations.
  - `POST /api/payment/razorpay/verify`: Cryptographic signature verification and atomic membership activation with calendar extension.
  - `POST /api/payment/razorpay/webhook`: Background webhook handler for asynchronous capture events.
- **Admin Gateway Endpoints (`server/adminRoutes.js`):**
  - `GET /api/admin/gateway/settings`: Reads configuration with masked secrets.
  - `PUT /api/admin/gateway/settings`: Updates keys, webhook secrets, and modes with audit logging.
  - `POST /api/admin/gateway/test-connection`: Live diagnostic health check.
  - `GET /api/admin/gateway/transactions`: Returns gateway transactions log.
- **Schema Migrations (`server/db.js`):**
  - Added non-destructive columns: `gateway_mode`, `auto_activate_membership`, `webhook_url` in `payment_settings`.
  - Added `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature` in `payment_orders`.

---

## Release Version: v3.1.0 — Unified UI/UX Redesign & Financial Reconciliation Parity
**Release Date:** November 14, 2026  
**Git Branch:** `feature/admin-panel-and-payment-management`

---

### 1. Design System & Theming
- **Overhauled Design System Stylesheet (`src/styles/adminDesignSystem.css`):**
  - Replaced legacy dark green palette (`#0E1310`, `#132A13`) with canonical student application tokens (`#F8F7F4` canvas, `#F4F1EB` cream sidebar, `#FFFEFC` crisp card surfaces).
  - Adopted Royal Blue (`#1E40AF` / `#2563EB`) as primary interactive CTA and active navigation color.
  - Implemented semantic status colors for subtle badges: emerald success (`#EBF5EF` / `#1E663B`), amber warning (`#FEF7EA` / `#9A6700`), crimson danger (`#FAEBEA` / `#B42318`), and blue info (`#EFF6FF` / `#1E40AF`).
  - Enforced `Inter` typography scale, removing oversized 800-weight headings.
  - Full support for both light mode (canonical default) and dark mode (obsidian `#151617` / `#1B1C1D` / `#222426`).

---

### 2. Administrative Layout & Shell
- **Admin Layout Component (`src/components/admin/AdminProtectedLayout.jsx`):**
  - Updated sidebar branding to use official circular logo emblem (`/assets/website-assets/img/logo-round.svg`) and clean text hierarchy (`Pratyaksh Ayurved` / `Administration`).
  - Added clean topbar breadcrumb trail (`Admin / Section Name`).
  - Styled global search bar and keyboard command palette trigger (`Ctrl+K`).
  - Replaced hardcoded text colors with semantic CSS variables, preventing invisible text bugs.
  - Added off-canvas slide-out drawer navigation for tablet and mobile devices (< 768px).

---

### 3. Module Redesign & Bug Fixes

#### 3.1 Executive Overview (`src/pages/admin/AdminDashboardOverview.jsx`)
- Eliminated double-padding bug caused by nested `.admin-page-content` containers.
- Re-skinned 4 KPI metric cards with soft ambient shadows and semantic icon wrappers.
- Redesigned 30-day SVG revenue trend line with royal blue gradient fill and terracotta admission bars.
- Updated curricular tier breakdown progress bars and pending payment claims queue.

#### 3.2 Student Directory (`src/pages/admin/AdminStudentDirectory.jsx`)
- **Resolved Zero Students Bug:** Corrected backend response consumption and pagination parsing (`json.data.students` and `json.data.pagination`).
- Re-skinned table with soft dividers, student initials avatars, and subtle status badges.
- Enhanced "Manually Add Student" modal with cryptographic invitation URL generator and clipboard copy.
- Added one-click CSV export functionality for filtered student records.

#### 3.3 Membership Plans & Coupons (`src/pages/admin/AdminMembershipPlans.jsx`)
- Re-skinned plan cards to match student website's pricing design with duration indicators and feature lists.
- Integrated tab navigation for switching between institutional plans and promotional scholarship coupons.
- Added modal for editing plan rates with non-destructive historical price change logging.

#### 3.4 Payment Settings (`src/pages/admin/AdminPaymentSettings.jsx`)
- Restructured into a clean two-column dashboard: Merchant Identity on left, Live Dynamic QR Simulator on right.
- Connected real-time NPCI `upi://pay` URI generator with interactive test amount and order reference inputs.
- Cleaned up alert banners to use semantic warning tokens instead of hardcoded hex colors.

#### 3.5 Payment Reconciliation Center (`src/pages/admin/AdminPaymentReconciliation.jsx`)
- Created 3-tab operational desk: Pending Student Claims, Unmatched Bank Credits, Reconciled History.
- Automated match detection algorithm identifying 100% UTR match and amount match.
- Redesigned inspection modal with side-by-side comparison between Student Claim (untrusted) and Bank Statement Evidence (trusted).
- Added atomic server-side approval and mandatory-reason rejection flows.

#### 3.6 Bank Email Monitor (`src/pages/admin/AdminBankEmailMonitor.jsx`)
- Re-skinned connection status card for Google Workspace Gmail listener.
- Cleaned up bank sender rules table (HDFC, ICICI, SBI, Axis, Kotak, Paytm).
- Built-in Developer Sandbox Simulator for injecting simulated bank alerts and testing regex extraction.

#### 3.7 Supabase Hub & Diagnostics (`src/pages/admin/AdminSupabaseDiagnostics.jsx`)
- Honest diagnostics card displaying operational mode (Hybrid Local SQLite with Supabase RLS Mirroring).
- Live schema table listing row counts across 10 institutional database tables.
- Credential hygiene panel explaining public anon key vs server-only service-role key.

#### 3.8 Institutional Reports & Ledgers (`src/pages/admin/AdminReportsAndExports.jsx`)
- **Resolved Revenue Discrepancy Bug:** Fixed backend SQL column naming error (`p.price_inr` -> `p.price`) and `LEFT JOIN` syntax in `/api/admin/reports/revenue`.
- Synchronized reports to display true database totals: **₹5,03,065** net revenue, **117** orders, and **₹11,179** AOV.
- Added one-click Audited Ledger CSV export and transactional notification delivery logs.

#### 3.9 Admin Sign In (`src/pages/admin/AdminLoginPage.jsx`)
- Re-skinned login card to match student authentication screen aesthetic (`LoginPage.jsx`).
- Incorporated official logo lockup (`/assets/website-assets/img/logo.svg`).
- Provided one-click role demo credentials buttons for Super Admin, Finance Officer, and Admissions Head.

---

### 4. Backend Server Routes & Data Fixes (`server/adminRoutes.js`)
- Corrected student count query to use `SELECT COUNT(DISTINCT s.id) as count` instead of fragile regex replace.
- Fixed `/api/admin/reports/revenue` SQL query by changing `p.price_inr` to `p.price`, changing `JOIN` to `LEFT JOIN`, and mapping `o.student_submitted_utr as utr_number`.
- Added multi-range date filtering (`7d`, `30d`, `90d`, `all`) with server-side sum and AOV calculations.
- Cleaned up duplicate active memberships for test accounts in database, ensuring exact parity (39 scholars, 38 active memberships, 1 expired).

---

### 5. Quality Assurance & Documentation
- **Automated QA Script (`scripts/test_admin_redesign_qa.mjs`):** Multi-viewport Puppeteer screenshot capture across 7 viewports.
- **Documentation Suite:**
  - `ADMIN_UI_UX_AUDIT.md` — Initial audit and problem diagnosis.
  - `ADMIN_REDESIGN_PLAN.md` — Step-by-step engineering plan.
  - `ADMIN_DESIGN_SYSTEM.md` — Complete token, typography, and component specification.
  - `ADMIN_UI_UX_BEFORE_AFTER.md` — High-level matrix and visual before/after analysis.
  - `ADMIN_FUNCTIONAL_TEST_REPORT.md` — Functional test matrix with 100% pass rate.
  - `ADMIN_RESPONSIVENESS_REPORT.md` — Cross-device evaluation and touch accessibility report.
  - `ADMIN_CHANGELOG.md` — Version history and release notes.

