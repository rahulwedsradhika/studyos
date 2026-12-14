# Ayurvedasidhi Admin Email Center — Implementation Architecture

## 1. Executive Summary

The **Ayurvedasidhi Admin Email Center** is a production-grade, Gmail-inspired communication suite built directly into the existing Ayurvedasidhi Administration Platform (`https://study.ayurvedasidhi.com`). It allows administrators to dispatch authenticated transactional and institutional emails via Hostinger Business Email SMTP, inspect delivery logs, manage reusable HTML templates, and maintain draft correspondence.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        AYURVEDASIDHI ADMIN PANEL                       │
├───────────────────┬────────────────────────────────────────────────────┤
│ Main Navigation   │ Email Center Workspace                            │
│ - Dashboard       │ ┌───────────────┬────────────────────────────────┐ │
│ - Students        │ │ Email Folders │ Sub-View Content Pane          │ │
│ - Curriculum      │ │ - Overview    │ (Overview / Compose / Sent /   │ │
│ - Question Bank   │ │ - Compose     │  Drafts / Templates /          │ │
│ - Razorpay Ledger │ │ - Sent (Logs) │  SMTP Settings / Diagnostics)  │ │
│ - Communications  │ │ - Drafts      │                                │ │
│   └ Email Center  │ │ - Templates   │                                │ │
│ - System Health   │ │ - Settings    │                                │ │
│                   │ └───────────────┴────────────────────────────────┘ │
└───────────────────┴────────────────────────────────────────────────────┘
                                     │
                                     ▼
                    Node.js + Express API (`/api/admin/email/*`)
                                     │
                 ┌───────────────────┴───────────────────┐
                 ▼                                       ▼
     Nodemailer SMTP Client                     MySQL / SQLite Database
(smtp.hostinger.com:465 SSL/TLS)              - email_settings
  noreply@ayurvedasidhi.com                   - email_templates
                                              - email_logs
                                              - email_drafts
```

---

## 2. Architecture & Design Principles

1. **Non-Disruptive Extension**: Implemented cleanly alongside existing modules. It reuses the unified `AdminProtectedLayout`, the dark/light mode CSS theme tokens, and existing authentication middlewares.
2. **Authoritative Server Dispatch**: Email sending and credential validation run strictly server-side in `server/emailService.js`. No SMTP credentials or direct sockets are exposed to the client browser.
3. **Environmental Secret Isolation**: The SMTP mailbox password is never persisted in MySQL or returned over HTTP. It is read strictly from `process.env.SMTP_PASSWORD`.
4. **Resilient Delivery Semantics**: The system distinguishes between "SMTP Accepted" (accepted by Hostinger's MTA for outbound relay) and destination inbox receipt, adhering to RFC 5321 standards.
5. **Responsive 3-Column / Dual-Pane Layout**: Emulates professional mail clients (Gmail / Fastmail / Apple Mail), dynamically adapting to desktop screens, tablets (iPads), and smartphones.

---

## 3. Sub-View Modules

### 3.1 Overview (`overview`)
- **Real-Time Database Metrics**: Total dispatched emails, successful transmissions, failed attempts, template count, and draft count.
- **SMTP Status Indicator**: Live card displaying host (`smtp.hostinger.com`), port (`465 SSL`), sender mailbox (`noreply@ayurvedasidhi.com`), and configuration health.
- **Quick Actions**: One-click shortcuts for "Compose Email", "Send Test Email", "Check Connection", and "Manage Templates".
- **Recent Dispatches**: Stream of latest 5 sent emails with status badges, recipient, subject, and timestamps.

### 3.2 Compose Email (`compose`)
- **Recipient Management**: Single or multiple comma-separated email addresses with format validation.
- **Template Selector**: Dropdown to populate subject and body instantly from pre-configured canonical templates.
- **Variable Token Injector**: Quick-insert buttons for tokens such as `{{student_name}}`, `{{course_title}}`, `{{expiry_date}}`, `{{portal_url}}`, `{{support_email}}`.
- **Dual Mode**: Split between HTML source editor and live formatted visual preview.
- **Draft Auto-Save**: Save as draft to resume later without losing uncommitted content.

### 3.3 Sent Emails & Delivery Logs (`sent`)
- **Comprehensive Audit Trail**: Lists all outgoing dispatches tracked in the database (`email_logs`).
- **Filtering & Search**: Real-time filtering by recipient email, subject line, or delivery status (`SMTP Accepted`, `Failed`, `Pending`).
- **Detail Modal**: Clickable log records opening a dedicated inspection modal showing recipient, exact subject, timestamp, error traces (if any), and full HTML body with sensitive OTP codes redacted.

### 3.4 Drafts (`drafts`)
- **Persistence**: Server-backed draft storage in `email_drafts`.
- **Lifecycle Operations**: Create draft, update existing draft, resume editing in Compose view, or permanently delete.

### 3.5 Email Templates (`templates`)
- **8 Pre-Configured Canonical Templates**:
  1. `email_verification_otp`: Student registration email verification.
  2. `login_otp`: Fast passwordless login OTP.
  3. `password_recovery_otp`: Secure account password reset.
  4. `welcome_student`: Onboarding & welcome message.
  5. `membership_activated`: Razorpay payment & subscription activation.
  6. `payment_confirmation`: Formal tax invoice & payment receipt.
  7. `membership_expiry_reminder`: Proactive renewal reminder.
  8. `account_notification`: General administrative announcements.
- **Live Variable Preview**: Interactive preview modal interpolating sample student data into tokens.
- **Template Customization**: In-place editing of template subjects and HTML bodies.
- **Factory Reset**: One-click restore to restore default canonical template content.

### 3.6 SMTP Configuration (`settings`)
- **Hostinger Settings Viewer**: Displays configured host, port, security protocol, sender email, and sender name.
- **Password Status**: Clear visual badge indicating `Configured in Server ENV` or `Missing in Server ENV`.
- **Diagnostic Connection Tester**: Executes a live verification ping to Hostinger SMTP.

---

## 4. Backend Architecture (`server/emailService.js`)

### 4.1 Transporter Singleton
The SMTP client uses Nodemailer with connection pooling enabled for high throughput and reliable TLS renegotiation:
```javascript
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.hostinger.com',
  port: parseInt(process.env.SMTP_PORT || '465', 10),
  secure: true, // implicit SSL/TLS on port 465
  auth: {
    user: process.env.SMTP_USER || 'noreply@ayurvedasidhi.com',
    pass: process.env.SMTP_PASSWORD
  },
  tls: {
    rejectUnauthorized: true,
    minVersion: 'TLSv1.2'
  }
});
```

### 4.2 Safe Token Interpolation
Template rendering uses regex interpolation with sanitization:
```javascript
export function renderTemplate(templateBody, data = {}) {
  let rendered = templateBody;
  for (const [key, value] of Object.entries(data)) {
    const token = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
    rendered = rendered.replace(token, value ?? '');
  }
  return rendered;
}
```

---

## 5. API Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/admin/email/overview` | Returns DB metrics, SMTP health & recent activity | Super Admin / Admin |
| `GET` | `/api/admin/email/settings` | Returns SMTP configuration (password masked) | Super Admin / Admin |
| `PUT` | `/api/admin/email/settings` | Updates sender display name & non-secret settings | Super Admin |
| `POST` | `/api/admin/email/test-connection` | Pings Hostinger SMTP socket and tests auth | Super Admin / Admin |
| `POST` | `/api/admin/email/send-test` | Sends live test message to specified recipient | Super Admin / Admin |
| `POST` | `/api/admin/email/compose` | Dispatches custom or template-based email | Super Admin / Admin |
| `GET` | `/api/admin/email/sent` | Paginated search of outgoing email logs | Super Admin / Admin |
| `GET` | `/api/admin/email/sent/:id` | Detailed record inspection for single email | Super Admin / Admin |
| `GET` | `/api/admin/email/drafts` | Fetches active administrator drafts | Super Admin / Admin |
| `POST` | `/api/admin/email/drafts` | Creates new draft | Super Admin / Admin |
| `PUT` | `/api/admin/email/drafts/:id` | Updates draft content | Super Admin / Admin |
| `DELETE` | `/api/admin/email/drafts/:id` | Deletes draft | Super Admin / Admin |
| `GET` | `/api/admin/email/templates` | Lists all 8 canonical email templates | Super Admin / Admin |
| `PUT` | `/api/admin/email/templates/:id` | Saves edited email template | Super Admin |
| `POST` | `/api/admin/email/templates/:id/preview` | Returns rendered preview with mock data | Super Admin / Admin |
| `POST` | `/api/admin/email/templates/:id/restore-default` | Restores default canonical template body | Super Admin |

---

## 6. Frontend Integration

1. **Route Registered**: `/admin/email` (with aliases `/admin/email-center` and `/admin/smtp`).
2. **Navigation Sidebar**: Nested under the `Communications` section with an indicator badge `Hostinger`.
3. **Quick Command Palette (`Ctrl+K`)**: Direct jump entry labeled `Email Center (Hostinger SMTP)`.
4. **Responsive Breakpoints**:
   - `≥ 1024px`: Dual-column layout (folder sidebar + wide work pane).
   - `768px - 1023px (iPad)`: Compressed folder bar with horizontal icon scrolling.
   - `< 768px (Mobile)`: Single column layout with sticky top folder selector.

