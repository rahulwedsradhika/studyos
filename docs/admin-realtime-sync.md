# Admin Real-Time Synchronization & Reconciliation — Pratyaksh Ayurveda

**Target Infrastructure:** `portal.pratyakshayurveda.in/api/`  
**Synchronization Engine:** `server/adminGateway.js`  

---

## 1. Real-Time Synchronization Lifecycle

To eliminate data divergence between local development and the authoritative production environment, the platform implements a synchronized read-through and write-through cache architecture:

```mermaid
flowchart TD
    Req["Incoming Admin Request"] --> CheckCache{"Cached & Fresh (<60s TTL)?"}
    CheckCache -- "Yes" --> RetCache["Return Fresh Cache (X-Data-Source: production-live)"]
    CheckCache -- "No" --> FetchLive["Fetch Live from portal.pratyakshayurveda.in"]
    FetchLive --> LiveOK{"Upstream 200 OK?"}
    LiveOK -- "Yes" --> StoreCache["Update Memory Cache & Invalidate Stale Keys"]
    StoreCache --> RetLive["Return Live Data (X-Data-Source: production-live)"]
    LiveOK -- "No / Timeout" --> LocalFallback["Read Local Fallback Cache"]
    LocalFallback --> RetFallback["Return Fallback (X-Data-Source: local-fallback)"]
```

---

## 2. Cache Invalidation Rules

When an administrator performs any state-modifying action:
1. **Course Mutation (`POST/PUT/DELETE /api/admin/courses`):**
   - Evicts cached keys: `course`, `course/active`, `course/allData/:id`, `admin/stats`, `admin/purchaseCount`.
2. **Subject Mutation (`POST/PUT/DELETE /api/admin/subjects`):**
   - Evicts cached keys: `subject`, `subject/course/:id`, `admin/stats`.
3. **Question Bank Mutation (`POST/DELETE /api/admin/questions`):**
   - Evicts paginated cache slices for `question*`.
4. **Test Series Mutation (`POST/PUT /api/admin/test-series`):**
   - Evicts cached keys: `test-series`, `test-series/course/:id`, `admin/purchaseCount`.

---

## 3. Upstream Failure & Recovery Protocol

If `portal.pratyakshayurveda.in` experiences transient latency or connectivity loss:
1. **Request Timeout:** Set to 10,000 ms to prevent hung UI requests.
2. **Provenance Header:** Clearly indicates origin:
   - `X-Data-Source: production-live`
   - `X-Data-Source: local-fallback`
3. **Zero Phantom Writes:** If an upstream mutation fails, the gateway will NEVER pretend it succeeded locally; the exact upstream error message is passed to the UI toast.

