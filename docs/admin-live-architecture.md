# Admin Live Production Architecture — Pratyaksh Ayurveda

**System Role:** Backend-for-Frontend (BFF) Live Production Gateway  
**Gateway Module:** `server/adminGateway.js` & `server/index.js`  
**Production Remote Host:** `https://portal.pratyakshayurveda.in/api/`  
**Local Development Port:** `http://localhost:3001` (API) & `http://localhost:5173` (Vite SPA)  

---

## 1. High-Level Architectural Diagram

```mermaid
flowchart TD
    subgraph Frontend["Localhost Admin SPA (React / Vite)"]
        UI["Admin Dashboard, Courses, Subjects, Test Series, Question Bank"]
        Store["Auth Storage (localStorage.pratyakshAdmin)"]
    end

    subgraph BFF["Localhost BFF Server (:3001)"]
        Gateway["Admin Gateway (adminGateway.js)"]
        Cache["Live Cache (60s TTL)"]
        Safety["Dry-Run Safety Gate"]
        Verifier["Verified Mutation Engine"]
    end

    subgraph Remote["Authoritative Production Infrastructure"]
        ProdAPI["portal.pratyakshayurveda.in/api/"]
        MediaCDN["Bunny.net Stream Library (330113)"]
        UploadHost["portal.pratyakshayurveda.in/upload/"]
    end

    UI -->|"CRUD Requests & Bearer Token"| Gateway
    Gateway --> Safety
    Safety -->|"Dry Run"| UI
    Safety -->|"Live Forwarding"| ProdAPI
    ProdAPI -->|"Live Payload"| Verifier
    Verifier -->|"Verification GET"| ProdAPI
    Verifier -->|"Confirmed Live State (X-Data-Source: production-live)"| UI
    ProdAPI --> MediaCDN
    ProdAPI --> UploadHost
```

---

## 2. Core Architectural Principles

### 2.1 Elimination of the Local Database as Primary Source of Truth
In previous iterations, the admin panel wrote mutations directly into a local SQLite database (`database.sqlite`), creating divergence from production.

Under the Live Admin Architecture:
1. **Production Authoritative:** All read operations (`GET /api/course`, `GET /api/subject`, `GET /api/test-series`, `GET /api/question`) resolve directly to the live production server.
2. **Provenance Transparency:** Every response carries an `X-Data-Source` header:
   - `production-live`: Sourced directly from `portal.pratyakshayurveda.in`.
   - `local-fallback`: Used exclusively as a resilient fallback in the event of upstream network interruption.
3. **No Phantom Records:** Administrative updates are executed against the production API, verified through immediate follow-up reads, and confirmed back to the client.

---

## 3. Verified Mutation Pipeline

When an administrator submits a form (e.g. creating or updating a course):

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrator
    participant SPA as Admin UI (:5173)
    participant BFF as Backend Gateway (:3001)
    participant Prod as Production API (portal)

    Admin->>SPA: Edits course & clicks "Save Course"
    SPA->>BFF: POST/PUT /api/admin/courses/:id
    Note over BFF: Check Safety Gate & Authorization Token
    BFF->>Prod: Forward PUT /api/course/:id with Bearer token
    Prod-->>BFF: 200 OK { status: true, message: "Course updated" }
    Note over BFF: Execute Verification Re-Fetch
    BFF->>Prod: GET /api/course/allData/:id
    Prod-->>BFF: 200 OK { data: { updated course record } }
    BFF-->>SPA: 200 OK { status: true, verifiedLive: true, liveRecord: ... }
    SPA-->>Admin: "Confirmed on Live Production API!"
```

1. **Step 1 (Payload Sanitization):** Validates field types, formats bilingual question structures, and attaches the active administrator JWT.
2. **Step 2 (Upstream Transmission):** Transmits request via HTTP `fetch` to `https://portal.pratyakshayurveda.in/api/...`.
3. **Step 3 (Immediate Verification Re-Fetch):** Re-queries the live resource endpoint (`GET /api/course/allData/:id`).
4. **Step 4 (Client Confirmation):** Returns verified state to the user interface with verification badges.

