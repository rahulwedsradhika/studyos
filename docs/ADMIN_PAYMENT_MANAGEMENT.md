# Admin Payment Management & Financial Oversight

**Platform**: Ayurvedasidhi Admin Panel  
**Primary Routes**:
- `/admin/payments/gateway`: Razorpay credentials, webhook status, test connection
- `/admin/reports`: Real-time transaction ledger, settlements, AOV, CSV export  
**Revision Date**: November 16, 2026

---

## 1. Administrative Capabilities

1. **Gateway Settings (`/admin/payments/gateway`)**:
   - Live / Test mode toggle.
   - Key ID, Key Secret, and Webhook Secret configuration.
   - Diagnostic 1-click Razorpay API connection test.
   - Webhook URL display (`https://study.ayurvedasidhi.com/api/payments/razorpay/webhook`).
2. **Transaction Ledger & Reports (`/admin/reports`)**:
   - Total Net Settled Revenue.
   - Razorpay Collection KPI vs Manual Bank Transfers.
   - Total Orders Placed and Average Order Value (AOV).
   - Real-time search by Student Name, Student Email, or Razorpay Payment ID (`pay_...`).
   - Order Status filtering (`Settled / Paid`, `Pending`, `Declined / Failed`).
   - 1-click CSV Export with comprehensive audit telemetry.

---

## 2. Administrative Security Controls

- Access to all `/api/admin/*` routes is restricted to authenticated administrative staff (`admin_users` table).
- Role-based permissions (`super_admin`, `finance_staff`, `admissions_staff`).
- All pricing modifications, membership extensions, and manual overrides are recorded immutably in `admin_audit_logs`.

