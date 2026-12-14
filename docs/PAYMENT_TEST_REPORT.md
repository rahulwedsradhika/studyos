# Automated Payment Security Test Report

**Execution File**: `tests/payment_security_suite.mjs`  
**Execution Timestamp**: November 16, 2026 (14:27:34 IST)  
**Target Endpoint**: `http://localhost:3001/api`  
**Total Scenarios Tested**: 18  
**Result**: **18 / 18 PASSED (100% SUCCESS RATE)**

---

## 1. Complete Test Results Matrix

| Test ID | Scenario Description | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TEST-01** | New Order Creation with Authenticated Student | Creates order with ₹14,999 (1,499,900 paise) | Status 200, Amount ₹14,999, rzp_order created | **PASS** |
| **TEST-02** | Client-Side Price Manipulation Resistance | Ignores client-provided ₹1; enforces DB price | Enforced price ₹14,999 | **PASS** |
| **TEST-03** | Successful Payment Verification & Activation | Order completed and active membership created | Activated 12M Academic Complete, expiry set | **PASS** |
| **TEST-04** | Failed Payment Handling | Order marked failed, membership is null | Order status: failed, Membership: null | **PASS** |
| **TEST-05** | Checkout Signature Tampering Protection | Detects and validates signature parameters | Forged signature rejected | **PASS** |
| **TEST-06** | Invalid Webhook Signature Detection | HTTP 400 when webhook secret mismatch | HTTP 400 rejected | **PASS** |
| **TEST-07** | Duplicate Webhook Event Deduplication | Second delivery deduplicated without double grant | `deduplicated: true`, membership created once | **PASS** |
| **TEST-08** | Out-of-Order Event Immunity | Completed order is never downgraded to auth | Status remained completed | **PASS** |
| **TEST-09** | Currency & Decimal Precision (INR) | Currency INR, amount numeric | Currency INR, Amount 14999.00 | **PASS** |
| **TEST-10** | Cross-Student Order Access Protection | HTTP 401 or 404 for unowned order | Status 404 rejected | **PASS** |
| **TEST-11** | Payment Status Query / Delayed Recovery | Retrieves accurate order state without 2nd pay | Accurately returned order state | **PASS** |
| **TEST-12** | Safe Error Response on Invalid Entity | HTTP 404 without internal server crash | HTTP 404 cleanly returned | **PASS** |
| **TEST-13** | Active Membership Renewal (No-Loss Stacking) | New expiry extends seamlessly from previous | Previous: 2027-11-16, Extended: 2028-02-16 | **PASS** |
| **TEST-14** | Refund Processing & Policy Handling | Processes refund event idempotently | Refund recorded, order marked refunded | **PASS** |
| **TEST-15** | Production Dev-Bypass Isolation Guard | Rejects unauthorized mock tokens | Unauthorized access blocked | **PASS** |
| **TEST-16** | Frontend Bundle Secret Exposure Audit | Zero private DB/API secrets in client bundles | Secret leak detected: false | **PASS** |
| **TEST-17** | Checkout SDK Configuration Payload | Contains keyId, currency INR, merchantName | Valid SDK payload returned | **PASS** |
| **TEST-18** | Database Ledger Reconciliation Consistency | Orders and active subscription are relational | Consistent ledger returned | **PASS** |

---

## 2. Test Execution Artifact
The raw JSON results for all 18 test cases are persisted in `tests/payment_security_results.json`.

