# DNS, Subdomain & SSL/TLS Configuration Guide

**Target Subdomain**: `study.ayurvedasidhi.com`  
**Parent Domain**: `ayurvedasidhi.com`  
**Host**: Hostinger  
**Revision Date**: November 16, 2026

---

## 1. Domain & DNS Architecture (Parent Domain Protection)

The production platform runs exclusively on the dedicated subdomain **`study.ayurvedasidhi.com`**.

> [!IMPORTANT]
> The primary domain `ayurvedasidhi.com` and any associated email MX records must remain completely untouched and unmodified.

### Recommended DNS Record (In your DNS Zone Manager)

| Type | Name / Host | Target / Points To | TTL | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **A** | `study` | `YOUR_HOSTINGER_SERVER_IP` | 300 / 14400 | Directs subdomain traffic to Hostinger |
| **CNAME** *(Alternative)* | `study` | `study.ayurvedasidhi.com.hosting.hostinger.com` | Auto | Aliases subdomain to Hostinger edge |

---

## 2. SSL/TLS Certificate Setup

1. In Hostinger hPanel, navigate to **Security** -> **SSL**.
2. Select the subdomain `study.ayurvedasidhi.com`.
3. Click **Install SSL** (Let's Encrypt).
4. Verify the certificate status changes to **Active**.
5. Enable **Force HTTPS** toggle in hPanel or rely on `deploy/hostinger/.htaccess`.
6. Verify no mixed-content HTTP requests occur during Razorpay Checkout.

