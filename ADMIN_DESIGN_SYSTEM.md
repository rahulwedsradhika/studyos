# Pratyaksh Ayurved — Unified Admin Design System Specification

## 1. Executive Summary & Design Philosophy

The **Pratyaksh Ayurved Administration Panel** (`/#/admin/*`) is engineered to feel like an authoritative, natural extension of the canonical student application. Rather than using an alien dark green template, the administration interface inherits directly from the institution's primary visual language:
- **Warm Editorial Canvas:** Ivory surfaces (`#F8F7F4`), soft cream sidebars (`#F4F1EB`), and crisp card surfaces (`#FFFEFC`).
- **Precision Typography:** `Inter` variable sans-serif with tight tracking (`-0.015em`), balanced line heights (`1.45–1.5`), and deliberate weight distinctions (500 for secondary, 600 for labels, 700 for headings).
- **Restrained Color Accents:** Primary Royal Blue (`#1E40AF` / `#2563EB`) for primary CTAs and active navigation anchors, paired with warm terracotta accents (`#A9442F`) for editorial marks, and semantic status indicators (muted forest emerald, warm amber, crimson).
- **Default Light Theme with Full Dark Mode Fidelity:** Light theme is the canonical default, reflecting the warmth of classical Ayurveda manuscripts, while dark mode inherits the student platform's obsidian palette (`#151617`, `#1B1C1D`, `#222426`).

---

## 2. Design Tokens & Color Palette

### 2.1 Surface & Canvas Tokens

| Token Name | Light Theme Value | Dark Theme Value | Usage |
| :--- | :--- | :--- | :--- |
| `--admin-bg-base` | `#F8F7F4` | `#151617` | Shell viewport canvas background |
| `--admin-bg-surface` | `#FFFEFC` | `#222426` | Card, container, and table background |
| `--admin-bg-card` | `#FFFEFC` | `#222426` | Card background |
| `--admin-bg-sidebar` | `#F4F1EB` | `#1B1C1D` | Navigation sidebar background |
| `--admin-bg-sidebar-hover` | `#F0EEE9` | `#2A2C2E` | Hovered navigation link |
| `--admin-bg-sidebar-active`| `#E9E5DE` | `#343638` | Active navigation pill surface |
| `--admin-bg-subtle` | `#F0EEE9` | `#2A2C2E` | Pill badges, code blocks, search inputs |
| `--admin-bg-input` | `#FFFFFF` | `#1A1C1E` | Form inputs, select dropdowns |

### 2.2 Typography Tokens

| Token Name | Light Theme Value | Dark Theme Value | Usage |
| :--- | :--- | :--- | :--- |
| `--admin-text-primary` | `#211F1C` | `#F8F6F2` | Primary page headings, metric values |
| `--admin-text-secondary` | `#504B46` | `#D5D0C7` | Table cells, descriptions, form labels |
| `--admin-text-muted` | `#625A52` | `#BCB6AC` | Captions, timestamps, breadcrumbs |
| `--admin-text-inverse` | `#FFFFFF` | `#1E1714` | High contrast button text |
| `--admin-text-sidebar` | `#211F1C` | `#F8F6F2` | Sidebar navigation labels |

### 2.3 Brand Action & Status Tokens

| Token Name | Light Theme Value | Dark Theme Value | Usage |
| :--- | :--- | :--- | :--- |
| `--admin-primary` | `#1E40AF` | `#2563EB` | Primary buttons, active nav indicators |
| `--admin-primary-hover` | `#1D4ED8` | `#3B82F6` | Primary button hover state |
| `--admin-accent` | `#A9442F` | `#F0A581` | Brand terracotta badges & highlight rules |
| `--admin-success-bg` | `#EBF5EF` | `rgba(45,122,77,0.16)` | Reconciled/Active badge background |
| `--admin-success-text` | `#1E663B` | `#4ADE80` | Reconciled/Active badge text |
| `--admin-warning-bg` | `#FEF7EA` | `rgba(217,119,6,0.16)`| Pending review badge background |
| `--admin-warning-text` | `#9A6700` | `#FBBF24` | Pending review badge text |
| `--admin-danger-bg` | `#FAEBEA` | `rgba(220,38,38,0.16)` | Rejected/Suspended badge background |
| `--admin-danger-text` | `#B42318` | `#F87171` | Rejected/Suspended badge text |
| `--admin-blue-bg` | `#EFF6FF` | `rgba(37,99,235,0.16)` | Informational/Audit notice background |
| `--admin-blue-text` | `#1E40AF` | `#60A5FA` | Informational/Audit notice text |

---

## 3. Typography Scale & Hierarchy

| Level | Size | Weight | Line Height | Letter Spacing | Element |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Page Title** | `1.45rem` (23px) | 700 | 1.25 | `-0.02em` | `h1.admin-page-title` |
| **Section Title** | `1.12rem` (18px) | 700 | 1.3 | `-0.015em` | `h2`, `.admin-card-title` |
| **Card Header** | `0.95rem` (15px) | 600 | 1.35 | `-0.01em` | `h3.admin-modal-title` |
| **Stat KPI Value** | `1.85rem` (30px) | 700 | 1.1 | `-0.025em` | `.admin-stat-value` |
| **Body Primary** | `0.875rem` (14px) | 500 / 600 | 1.5 | normal | Table cells, form text |
| **Subtext / Helper**| `0.80rem` (13px) | 400 / 500 | 1.45 | normal | `.admin-page-subtitle`, hints |
| **Micro / Badges** | `0.70rem` (11px) | 700 | 1.2 | `+0.04em` | `.admin-badge`, `.admin-kbd` |

---

## 4. UI Components Specification

### 4.1 Shell Navigation Layout
- **Sidebar Header:** Incorporates the circular brand emblem (`/assets/website-assets/img/logo-round.svg`) alongside `Pratyaksh Ayurved` and uppercase subtitle `Administration`.
- **Navigation Groups:**
  1. *Overview* (Dashboard)
  2. *Academics & Scholars* (Student Directory, Membership Plans)
  3. *Finances & UPI* (Reconciliation Desk, Payment Settings, Reports & Ledgers)
  4. *Infrastructure* (Bank Email Monitor, Supabase Hub)
- **Active State:** Inset 3px royal blue border (`#1E40AF`), `#E9E5DE` background, and bold 600 weight.
- **Collapsible Support:** Icon-only view at 72px width on desktop; mobile drawer overlay on screens < 768px.

### 4.2 Topbar Command Center
- **Breadcrumb Trail:** `Admin / Section Name` with subtle slash separators.
- **Global Command Palette:** Shortcut `Ctrl+K` with responsive trigger displaying instant navigation targets and keyboard shortcuts.
- **Classroom Quick-Link:** Direct egress link to the student classroom view (`/#/app`).
- **Profile Pill:** Displays administrator initials, full name, role title, and one-click secure sign-out.

### 4.3 KPI Stat Cards
- Standard min-width 220px in fluid CSS grid.
- Surface: Crisp white (`#FFFEFC`), 1px border (`#E5E0D9`), 10px corner radius (`--admin-radius-md`).
- Metric value rendered in 700 weight with formatted currency (`₹5,03,065`) and cohort trend badges.

### 4.4 Data Tables
- Header: Subtle ivory background (`#F4F1EB`), uppercase tracking (`+0.05em`), font size `0.75rem`.
- Row dividers: Clean 1px border (`#E5E0D9`), hover state `#FAF8F5`.
- Sticky horizontal scroll container with no viewport-breaking overflow.
- Server-side pagination controls with count summary (`Showing 10 of 39`) and Previous/Next buttons.

### 4.5 Modals and Drawers
- Full viewport backdrop with subtle `backdrop-filter: blur(3px)` and 55% black opacity.
- Centered modal container (`--admin-bg-surface`), rounded 14px (`--admin-radius-lg`), soft shadow.
- Clear structural division: Header with title & close icon, scrollable body, and sticky action footer.

---

## 5. Responsive Breakpoint Rules

| Breakpoint | Target Devices | Layout Rules |
| :--- | :--- | :--- |
| `> 1200px` | Large Desktop / Workstations | 250px sidebar, multi-column KPI grid (4 columns), expanded charts |
| `1024px – 1199px`| Standard Laptops & Tablets (Landscape) | 250px sidebar, 3-column KPI grid, horizontally scrollable data tables |
| `768px – 1023px` | Tablets (Portrait) / iPad Mini | 72px collapsed sidebar or drawer, 2-column KPI grid |
| `< 768px` | Mobile Devices (375px – 430px) | Off-canvas mobile slide-over drawer, 1-column KPI grid, wrapped button bars |

---

## 6. Financial & Security Integrity Rules
1. **Reconciliation Ground Truth:** Client-submitted UTR strings are marked untrusted until cross-referenced with bank email signals or net banking verification.
2. **Atomic Entitlement Mutation:** Membership activation is strictly executed server-side via transaction; client storage never bypasses authorization.
3. **Audit Trail Logging:** Every manual student enrollment, price change, and payment reconciliation writes an immutable record to `admin_audit_logs`.
4. **Key Hygiene:** Client applications are provided public publishable keys only (`anon_key`); `service_role_key` is strictly confined to server environment variables.

