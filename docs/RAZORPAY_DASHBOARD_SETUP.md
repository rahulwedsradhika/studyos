# Razorpay Dashboard Setup & Account Configuration

**Target Domain**: `https://study.ayurvedasidhi.com`  
**Brand**: Ayurvedasidhi  
**Webhook URL**: `https://study.ayurvedasidhi.com/api/payments/razorpay/webhook`  
**Revision Date**: November 16, 2026

---

## 1. Navigating Razorpay Dashboard

1. Log into your [Razorpay Dashboard](https://dashboard.razorpay.com).
2. Note the environment toggle in the top navigation bar:
   - **Test Mode**: Used for sandbox simulation and automated validation tests.
   - **Live Mode**: Used for processing genuine student payments in INR.

---

## 2. API Keys Generation

### Step A: Test Mode API Keys (For Initial Setup)
1. Switch toggle to **Test Mode**.
2. Go to **Account & Settings** -> **API Keys**.
3. Click **Generate Test Key**.
4. Copy the **Key ID** (`rzp_test_...`) and **Key Secret**.
5. Save these securely into your Hostinger environment as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.

### Step B: Live Mode API Keys (When Ready for Real Admissions)
1. Complete Razorpay KYC and Merchant Onboarding.
2. Switch toggle to **Live Mode**.
3. Go to **Account & Settings** -> **API Keys**.
4. Click **Generate Live Key**.
5. Copy the **Key ID** (`rzp_live_...`) and **Key Secret**.
6. Update your server environment variables accordingly.

---

## 3. Webhook Setup (Crucial for Automatic Membership Activation)

1. In Razorpay Dashboard, go to **Account & Settings** -> **Webhooks**.
2. Click **Add New Webhook**.
3. In **Webhook URL**, enter:
   ```
   https://study.ayurvedasidhi.com/api/payments/razorpay/webhook
   ```
4. In **Secret**, enter a strong random 32+ character string.
   *(Save this exact string into your environment as `RAZORPAY_WEBHOOK_SECRET`).*
5. Under **Active Events**, check the following events:
   - `order.paid` (Fires when an order is paid)
   - `payment.captured` (Fires when payment capture succeeds)
   - `payment.failed` (Fires when a transaction is declined)
   - `refund.processed` (Fires when a refund is completed)
6. Click **Save Webhook**.

---

## 4. Mandatory Compliance Pages on Website

Before activating Live Mode, Razorpay compliance teams verify the presence of standard institutional policy pages:
- **Contact Us**: Address, official contact number, support email (`support@ayurvedasidhi.com`).
- **About Us**: Institute background, pedagogical philosophy, faculty details.
- **Privacy Policy**: Student data protection, cookie policy.
- **Terms & Conditions**: Admission terms, intellectual property, platform conduct.
- **Refund & Cancellation Policy**: Clear disclosure regarding membership renewals, cancellations, and cooling-off periods.
- **Pricing & Currency**: All membership tiers displayed transparently in INR (`₹`).

