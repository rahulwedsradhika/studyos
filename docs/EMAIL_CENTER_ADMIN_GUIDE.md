# Ayurvedasidhi Admin Email Center — Administrator User Guide

## 1. Introduction

Welcome to the **Ayurvedasidhi Email Center**, a centralized communication management module integrated into your administration panel. Powered by **Hostinger Business Email** (`noreply@ayurvedasidhi.com`), this module enables institute administrators to dispatch transactional notices, manage reusable email templates, draft correspondence, and audit email deliveries in real time.

---

## 2. Setting Up Your Hostinger Mailbox Password

Before sending emails, the server must be configured with your Hostinger mailbox password.

### Step 1: Open the Server Environment File
In the project root directory, locate and open your `.env` file:
```
c:\Users\targe\Downloads\pratyakshayurveda\.env
```

### Step 2: Configure the SMTP Variables
Ensure the following lines exist and replace `YOUR_ACTUAL_HOSTINGER_MAILBOX_PASSWORD` with your real Hostinger email password:

```ini
# Hostinger SMTP Configuration
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=noreply@ayurvedasidhi.com
SMTP_PASSWORD=YOUR_ACTUAL_HOSTINGER_MAILBOX_PASSWORD
SMTP_FROM_NAME=Ayurvedasidhi
SMTP_FROM_EMAIL=noreply@ayurvedasidhi.com
```

### Step 3: Restart the Backend Server
After saving `.env`, restart the Node.js backend:
```bash
node server/index.js
```
The Email Center will immediately detect that `SMTP_PASSWORD` is configured.

---

## 3. Accessing the Email Center

1. Log into the Ayurvedasidhi Admin Panel at:
   `http://localhost:5173/admin/login` (or `https://study.ayurvedasidhi.com/admin/login` in production).
2. In the left navigation sidebar under the **Communications** group, click **Email Center**.
   *(Direct URL: `/admin/email`)*
3. You can also press **Ctrl+K** anywhere in the admin dashboard to open the Command Palette and type **"Email"** to jump directly to the Email Center.

---

## 4. Sending Your First Test Email

To verify that your Hostinger SMTP credentials and DNS records are active:

1. In the Email Center, select the **Overview** tab or the **SMTP Settings** tab.
2. Click the blue **"Send Test Email"** button.
3. A modal dialog will appear. Enter a recipient email address (e.g., your personal Gmail or work inbox).
4. Click **"Dispatch Test Email"**.
5. The system connects to `smtp.hostinger.com:465` over SSL/TLS:
   - If successful, you will see a green confirmation badge: **"Test email accepted by Hostinger SMTP!"**.
   - The test message will be logged in the database and visible in your **Sent Emails** log.
   - Check your destination inbox to confirm receipt.

---

## 5. Composing and Sending Custom Emails

1. In the sub-navigation bar, click **Compose**.
2. **Recipient**: Enter a single email or multiple comma-separated addresses (`student1@example.com, student2@example.com`).
3. **Template Shortcut (Optional)**: Select an existing template from the dropdown (e.g., *Welcome Student* or *Payment Confirmation*) to automatically pre-fill the subject and body.
4. **Dynamic Token Pills**: Click any of the token pills above the editor to insert dynamic placeholders:
   - `{{student_name}}` — Student's full name.
   - `{{course_title}}` — Enrolled course or curriculum track.
   - `{{expiry_date}}` — Subscription expiration date.
   - `{{portal_url}}` — Direct link to the student classroom.
   - `{{support_email}}` — Institute helpdesk email.
5. **Preview Tab**: Switch between **"Edit Markup"** and **"Live HTML Preview"** to inspect how the email will render on desktop and mobile screens.
6. **Save Draft**: If you want to finish composing later, click **"Save Draft"**. You can retrieve and edit it at any time from the **Drafts** tab.
7. **Send**: Click **"Send Message"** to dispatch the email through Hostinger SMTP.

---

## 6. Managing Email Templates

The platform comes pre-configured with **8 Canonical Templates**:
- **Email Verification OTP**: OTP codes for registration verification.
- **Login OTP**: Fast passwordless login codes.
- **Password Recovery OTP**: Security reset instructions.
- **Welcome Student**: Student onboarding welcoming new scholars.
- **Membership Activated**: Confirmation of active subscription.
- **Payment Confirmation**: Official payment receipt.
- **Membership Expiry Reminder**: Proactive renewal reminder.
- **Account Notification**: General administrative announcements.

### How to Edit a Template:
1. Navigate to the **Templates** tab.
2. Click **"Edit Template"** on the card you wish to modify.
3. Adjust the subject line or customize the HTML content.
4. Click **"Save Changes"**.

### How to Preview a Template:
1. Click **"Preview"** on any template card.
2. The modal demonstrates how the template renders with realistic sample student data substituted for all `{{tokens}}`.

### How to Restore Default Templates:
If you make accidental modifications, click **"Restore Default"** on any template card to immediately reset it to its canonical built-in content.

---

## 7. Inspecting Sent Emails & Delivery Logs

1. Click on the **Sent** tab in the Email Center.
2. You will see a chronological table of all emails dispatched by the platform.
3. **Search & Filter**: Search by recipient email address or subject line.
4. **Delivery Statuses**:
   - **`SMTP Accepted`** (Green): Successfully accepted by Hostinger's mail transmission server (`250 OK`).
   - **`Failed`** (Red): The connection was rejected, credentials were invalid, or recipient address syntax was erroneous.
   - **`Pending`** (Yellow): Message currently in the dispatch queue.
5. **View Email Details**: Click **"View Details"** on any row to open the complete inspection modal, showing the exact sent subject, timestamp, server response, and full rendered body (sensitive OTP codes are automatically masked for privacy).

---

## 8. Summary of Keyboard Shortcuts & Quick Actions

- **Ctrl + K**: Open Command Palette to navigate to any admin section.
- **Send Test Email Button**: Top-right of Overview and SMTP Settings views.
- **Test SMTP Connection**: Ping the server socket without sending an email.

