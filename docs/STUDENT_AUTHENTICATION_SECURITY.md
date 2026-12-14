# Student Authentication & Authorization Security Specification

**Platform**: Ayurvedasidhi Learning System  
**Target Domain**: `https://study.ayurvedasidhi.com`  
**Revision Date**: November 16, 2026

---

## 1. Authentication Architecture

- **Session Protocol**: Bearer token / authenticated session authorization.
- **Account Verification**: OTP email verification via `student_otps` table.
- **Password Security**: Strong hashing for credential verification, expiring password reset tokens.
- **Authorization Gating**: Every educational lecture, MCQ drill, and mock test endpoint queries the student's active entitlement in `memberships` table on the server:
```sql
SELECT * FROM memberships 
WHERE student_id = ? AND status = 'active' AND expiry_date > ? 
ORDER BY expiry_date DESC LIMIT 1;
```

---

## 2. Production Isolation Rule (Strict Quarantine of Dev Bypasses)

In localhost development, developer shortcuts (e.g. `valid_v3_student_session` or mock tokens) may have been used for rapid testing.

In production at `study.ayurvedasidhi.com`:
```javascript
const isProduction = process.env.NODE_ENV === 'production' || process.env.APP_ENV === 'production';
if (isProduction) {
  if (token === 'valid_v3_student_session' || token === 'mock_test_token_123' || token.startsWith('jwt_mock_')) {
    return null; // Immediately rejected with HTTP 401
  }
}
```
**Result**: Public users can never obtain paid membership entitlements via client-side storage manipulation or mock strings.

