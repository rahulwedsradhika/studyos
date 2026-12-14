# Hostinger SMTP & Business Email Configuration Guide

## 1. SMTP Service Specification

Ayurvedasidhi utilizes **Hostinger Business Email** for outbound transactional notifications and administrative communications.

| Parameter | Recommended Value | Alternative / Fallback |
|---|---|---|
| **SMTP Host** | `smtp.hostinger.com` | `smtp.titan.email` (if using Titan platform) |
| **SMTP Port** | `465` | `587` |
| **Encryption Protocol** | **Implicit SSL/TLS** (`secure: true`) | STARTTLS (`secure: false`, `requireTLS: true`) |
| **Authentication** | Username + Password | None |
| **Sender Username** | `noreply@ayurvedasidhi.com` | Configured Hostinger Mailbox |
| **Sender Display Name** | `Ayurvedasidhi` | `Ayurvedasidhi Learning Platform` |
| **Destination Protocol** | Outgoing SMTP only | (IMAP is not required for transactional sending) |

> [!IMPORTANT]
> **Port 465 vs Port 587**: Port 465 establishes an immediate TLS connection upon TCP handshake. This prevents plain-text sniffing, eliminates STARTTLS renegotiation timeouts common on shared hosting, and is strictly required by Hostinger's high-security outbound mail cluster.

---

## 2. Server Environment Variables Setup

To prevent sensitive mailbox credentials from leaking into Git repositories or frontend client bundles, SMTP authentication is managed exclusively through server environment variables.

### 2.1 File Location
On your server (localhost or Hostinger VPS / Cloud / Node.js instance), open or create the `.env` file located in the project root:
```
c:\Users\targe\Downloads\pratyakshayurveda\.env
```

### 2.2 Environment Variables Definition
```ini
# ==============================================================================
# AYURVEDASIDHI — HOSTINGER SMTP EMAIL CONFIGURATION
# ==============================================================================
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=noreply@ayurvedasidhi.com
SMTP_PASSWORD=YOUR_ACTUAL_HOSTINGER_MAILBOX_PASSWORD
SMTP_FROM_NAME=Ayurvedasidhi
SMTP_FROM_EMAIL=noreply@ayurvedasidhi.com
```

> [!WARNING]
> Replace `YOUR_ACTUAL_HOSTINGER_MAILBOX_PASSWORD` with the real password created during mailbox provisioning in the Hostinger hPanel. Never commit `.env` into public Git repositories.

---

## 3. Hostinger hPanel Mailbox Provisioning

1. Log into your **Hostinger Account** at `https://hpanel.hostinger.com/`.
2. In the top navigation, navigate to **Emails** > **Email Accounts**.
3. Select your domain: `ayurvedasidhi.com`.
4. Click **Create Email Account**:
   - **Email Name**: `noreply`
   - **Domain**: `@ayurvedasidhi.com`
   - **Password**: Create a strong 16+ character password containing letters, numbers, and symbols.
5. Click **Create**.
6. Note the exact password you specified; this password must be set as `SMTP_PASSWORD` in your server `.env` file.

---

## 4. DNS Deliverability Records (SPF, DKIM, DMARC)

To guarantee that outgoing emails arrive in student inboxes (Inbox folder) rather than being flagged as spam by Google Workspace, Gmail, Yahoo, or Microsoft Outlook, configure the following DNS records in the **Hostinger DNS Zone Editor**:

### 4.1 SPF (Sender Policy Framework) Record
Authorizes Hostinger mail servers to transmit emails on behalf of `ayurvedasidhi.com`.
- **Type**: `TXT`
- **Name / Host**: `@`
- **Value**:
  ```text
  v=spf1 include:_spf.hostinger.com ~all
  ```
- **TTL**: `3600`

### 4.2 DKIM (DomainKeys Identified Mail) Record
Provides cryptographic signatures verifying email headers have not been forged.
- In Hostinger hPanel, go to **Emails** > **Email Accounts** > **DNS Settings**.
- Hostinger automatically generates a 2048-bit DKIM selector key (typically `hostingermail._domainkey`).
- **Type**: `CNAME` or `TXT` (as specified by Hostinger hPanel)
- **Host**: `hostingermail._domainkey`
- **Value**: `hostingermail.domainkey.hostinger.com.`

### 4.3 DMARC (Domain-based Message Authentication) Record
Instructs receiving mail servers how to treat messages failing SPF or DKIM checks.
- **Type**: `TXT`
- **Name / Host**: `_dmarc`
- **Value**:
  ```text
  v=DMARC1; p=quarantine; sp=quarantine; pct=100; rua=mailto:admin@ayurvedasidhi.com; aspf=r;
  ```
- **TTL**: `3600`

---

## 5. Hostinger Sending Limits & Quotas

Hostinger Business Email enforces standard outgoing rate limits to protect IP reputation:
- **Hourly Limit**: ~200 - 500 emails per hour (dependent on your Hostinger plan).
- **Daily Limit**: ~1,000 - 5,000 emails per day.
- **Attachment Cap**: 25 MB per single message.
- **Anti-Spam Filter**: High bounce rates (>5%) or spam complaints trigger temporary sender throttling.

The Ayurvedasidhi Email Center automatically logs every dispatch attempt in MySQL (`email_logs`), allowing you to monitor transmission velocity and prevent hitting hourly caps.

---

## 6. Troubleshooting Common SMTP Errors

| Error Message | Root Cause | Resolution |
|---|---|---|
| `SMTP_PASSWORD environment variable is not configured` | The `.env` file is missing `SMTP_PASSWORD`. | Add `SMTP_PASSWORD=your_password` in `.env` and restart the backend server. |
| `535 5.7.8 Error: authentication failed` | Incorrect password or mailbox username in `.env`. | Verify login at `mail.hostinger.com` using the exact username and password. |
| `ETIMEDOUT` or `ECONNREFUSED` on port 465 | Outgoing port 465 blocked by firewall or ISP. | Ensure outbound TCP port 465 is open in your cloud firewall / security group. |
| `self signed certificate in certificate chain` | Intercepting proxy or invalid SSL cert. | Ensure your server's CA certificates are up to date (`update-ca-certificates`). Do NOT disable `rejectUnauthorized`. |
| `550 5.7.1 Relaying denied` | Sender email does not match authenticated mailbox. | Ensure `SMTP_FROM_EMAIL` is set to `noreply@ayurvedasidhi.com` (matching `SMTP_USER`). |

