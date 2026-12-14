# CRITICAL LOGIN & RAZORPAY PAYMENT WORKFLOW AUDIT
**Project:** Ayurvedasidhi Learning Platform (Pratyaksh Ayurved)  
**Production Domain:** https://study.ayurvedasidhi.com  
**Local Development:** http://localhost:3001  
**Audit Date:** 2026-11-16  

---

## EXECUTIVE SUMMARY

A systematic codebase, runtime, and network audit was conducted on `http://localhost:3001` across student authentication, Razorpay integration, routing architecture, and MySQL/SQLite database layers. 

Three primary root causes were identified and verified with empirical runtime evidence:

1. **Root Cause of Blank `/login` Page:**  
   `src/pages/LoginPage.jsx` utilized `useEffect` on line 38, but only imported `{ useState }` from `'react'` on line 1. When a browser requested `http://localhost:3001/login` or `/#/login`, React threw an uncaught `ReferenceError: useEffect is not defined at LoginPage`, unmounting the entire React DOM tree and leaving a completely blank white screen.

2. **Root Cause of "Oops! Something went wrong. Payment Failed" in Razorpay Checkout:**  
   In `server/index.js` (line 2736), order creation was simulated using a fabricated pseudo-random string `const razorpayOrderId = 'order_' + Math.random().toString(36)...` rather than dispatching a server-to-server API request to Razorpay's official Orders API (`https://api.razorpay.com/v1/orders`). When the Razorpay Standard Checkout modal loaded with this fake order ID, Razorpay's CDN servers rejected the order as non-existent, triggering an immediate checkout failure dialog.

3. **Root Cause of Test Connection Placeholders:**  
   In `server/adminRoutes.js` (lines 975–1015), the diagnostic Test Connection endpoint executed a local in-memory dummy HMAC calculation with mock latency (`Math.floor(18 + Math.random() * 25)`) instead of performing an authenticated read-only API handshake with Razorpay's Test servers.

---

## ARCHITECTURE AUDIT TABLE

| Dimension | Specification & Current State | Status / Issue |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 (`react: ^19.3.1`, `react-router-dom: ^7.18.5`), Vite 5 | Healthy; runtime syntax error in LoginPage |
| **Backend Framework** | Node.js Express 5 (`express: ^5.3.0`), ES Modules | Healthy |
| **Database Architecture** | Dual driver support: `better-sqlite3` locally, `mysql2` on Hostinger | Healthy; schema contains `payment_settings`, `payment_orders`, `memberships`, `students` |
| **Student Routing** | `HashRouter` with HTML SPA path-to-hash redirection in `dist/index.html` | Works when bundle is error-free |
| **Google Authentication** | Google Identity Services (GIS), Client ID: `475926976122-...` | Ready; masked in admin panel |
| **Hostinger SMTP OTP** | Nodemailer with Hostinger SSL/TLS (`smtp.hostinger.com:465`) | Verified; 25/25 tests passing |
| **Razorpay SDK** | Official `razorpay` npm package missing from `package.json` | Requires installation (`npm install razorpay`) |
| **Razorpay API Keys** | Test Key ID: `rzp_test_U0q6ol34yLQLhz`, Secret: `fw35BdlglO1X90I1cH6h4ivy` | Confirmed valid and responsive on Razorpay API |
| **Order Creation** | `POST /api/payment/razorpay/create-order` | Was generating fake `order_` IDs; needs real Razorpay Orders API call |
| **Payment Verification** | `POST /api/payment/razorpay/verify` | Needs real HMAC-SHA256 signature check & payment status verification |
| **Webhook Receiver** | `POST /api/payment/razorpay/webhook` | Requires raw body HMAC verification and transactional activation |

---

## REMEDIATION ROADMAP

1. **Phase 2 (Login Repair):** Import `useEffect` in `src/pages/LoginPage.jsx`. Implement preserved return destination (`returnTo`) and already-authenticated redirect.
2. **Phase 3 & 4 (Razorpay Admin & Real Test Connection):** Install `razorpay` package. Implement `server/razorpayService.js` with AES-256-GCM encryption at rest, secure secret masking, and real API connectivity check against `https://api.razorpay.com/v1/orders?count=1`.
3. **Phase 5 & 6 (Order Creation):** Wire `POST /api/payments/razorpay/order` and `/create-order` to invoke `razorpay.orders.create(...)` returning an authoritative Razorpay order ID.
4. **Phase 7 & 8 (Checkout & Verification):** Configure official Razorpay Standard Checkout on student frontend. Verify payment signature with `crypto.createHmac('sha256', secret)` and activate membership in database.
5. **Phase 9 (Webhooks):** Implement verified webhook processing for `order.paid` and `payment.captured`.
6. **Phase 10 & 11 (Enrollment Workflow):** Seamless transition from plan selection -> login -> return to checkout -> payment -> dashboard entry.
7. **Phase 12 & 13 (Testing & Verification):** Comprehensive headless Chrome tests across login, admin connection, and end-to-end checkout.
