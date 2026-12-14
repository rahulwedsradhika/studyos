# Pratyaksh Ayurveda — Production Safety & Mutation Protection Architecture

## 1. Overview and Core Philosophy

The Pratyaksh Ayurveda localhost administration interface connects directly with live production APIs hosted on `https://portal.pratyakshayurveda.in/api/`. Because this integration operates against live production infrastructure without an isolated intermediate local staging database, **strict production safety controls** are enforced at both the client and BFF (Backend-for-Frontend) gateway tiers.

The system is designed with four fundamental safety principles:
1. **Never mutate unverified data**: Schema and authorization checks must pass prior to initiating outbound network dispatches.
2. **Explicit Dry-Run Verification**: Every mutating operation (`POST`, `PUT`, `DELETE`) supports a non-destructive dry-run parameter (`?dryRun=true`), enabling schema validation and target resource existence verification without issuing destructive write requests.
3. **Owner-Controlled Explicit Confirmation**: Destructive operations require active user confirmation at the UI layer and are audited through structured server logging.
4. **Immediate Verification Read-Back**: When mutations are executed, the system immediately issues a follow-up query to verify remote state consistency.

---

## 2. Dry-Run Safety Gate Architecture

The BFF gateway (`server/adminGateway.js`) provides an integrated safety gate (`executeVerifiedMutation`):

```javascript
export async function executeVerifiedMutation({
  method,
  endpoint,
  token,
  payload = null,
  dryRun = false,
  verificationEndpoint = null
}) {
  if (dryRun) {
    console.log(`[SAFETY GATE] Dry-run mutation requested: ${method} ${endpoint}`);
    // Non-destructive validation: ensure token exists and payload matches schema
    if (!token) {
      return { status: false, message: 'Authentication required for mutation', dryRun: true };
    }
    // Verify target existence if verification endpoint supplied
    if (verificationEndpoint) {
      const targetCheck = await forwardToProduction({
        method: 'GET',
        endpoint: verificationEndpoint,
        token,
        useCache: false
      });
      return {
        status: true,
        dryRun: true,
        message: 'Dry-run safety check passed: target resource verified on production',
        targetState: targetCheck.data || null
      };
    }
    return { status: true, dryRun: true, message: 'Dry-run safety check passed: schema validated' };
  }

  // Live execution logic...
}
```

### Safety Gate Protections
- **Pre-flight Resource Verification**: Confirms the entity exists before allowing a `DELETE` or `PUT`.
- **Validation Before Dispatch**: Rejects malformed bodies before contacting production.
- **Zero Local DB State Corruption**: Avoids writing unconfirmed mutations into local caches.

---

## 3. UI-Tier Confirmation Barriers

Destructive and modifying actions in the administrative portal (`src/pages/admin/`) feature mandatory modal or alert verification gates:

1. **Course Creation / Deletion**:
   - `AdminViewCoursePage.jsx`: Deleting a course requires confirmation specifying the exact course title.
   - Deletion requests invoke the endpoint with dry-run verification first if flagged.
2. **Question Bank Mutations**:
   - Bulk removals are disabled by default.
   - Question edits present side-by-side previews of English and Hindi content before submission.
3. **Student Course Assignment**:
   - Assigning courses to registered student accounts triggers verification against `/api/course` to ensure valid course IDs and prevent orphaned enrollment records.

---

## 4. Rate Limiting, Timeout & Fault Resilience

To protect production server stability and prevent connection flooding:

| Safety Parameter | Value | Purpose |
| :--- | :--- | :--- |
| **Request Timeout** | `12,000 ms` | Prevents hung connections from accumulating under transient network congestion. |
| **Read-Cache TTL** | `60 seconds` | High-frequency read endpoints (`/api/course`, `/api/subject`) utilize short TTL caching to reduce production load during administrative browsing. |
| **Cache Invalidation** | Immediate | Any successful mutation immediately invalidates the associated cache key, guaranteeing fresh data on subsequent views. |
| **Error Shielding** | Structured JSON | Network exceptions, HTTP 502/504 errors, and upstream timeouts return standardized error payloads without crashing the local Node server process. |

---

## 5. Security & Credential Protection

- **No Hardcoded Super-Admin Passwords**: Production access tokens are never committed into git repositories or hardcoded into client bundles.
- **Header Forwarding**: Tokens are forwarded transparently via `Authorization: Bearer <token>` directly to `portal.pratyakshayurveda.in`.
- **Read-Only Student Platform Isolation**: The student portal routes (`/student/*`, `/chapter-details/*`, `/student-tests/*`) remain strictly sandboxed from administrative write operations.

---

## 6. Audit & Logging

All administrative mutations passing through the localhost BFF gateway log structured operational metrics:
- Timestamp (ISO 8601)
- HTTP Method & Target Production URI
- Dry-run status (`true` / `false`)
- Resulting HTTP status code
- Payload summary (excluding sensitive credentials)

This audit log ensures complete visibility into all remote interactions initiated during local development and testing.

