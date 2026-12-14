# Admin Media & Asset Integration — Pratyaksh Ayurveda

**Target Media Infrastructure:**
- Upload API: `https://portal.pratyakshayurveda.in/api/upload`
- Static Upload Host: `https://portal.pratyakshayurveda.in/upload/`
- Video CDN: Bunny.net Stream Library ID `330113` (`https://iframe.mediadelivery.net/embed/330113/`)
- Local Asset Cache: `public/assets/upload/`

---

## 1. Media Delivery Architecture

The Pratyaksh Ayurveda platform segregates media assets into three tiers:

1. **Promotional & Course Banners:**
   - Sourced from `https://portal.pratyakshayurveda.in/upload/<filename>`
   - Cached on-the-fly by the localhost proxy middleware in `server/index.js`
   - Served locally via `/upload/*` and `public/assets/upload/*`

2. **Lecture Notes & Question PDFs:**
   - PDFs uploaded by administrators are stored at `upload/<timestamp>_<filename>.pdf`
   - Downloaded and streamed directly inside the browser using native PDF viewers or iframe embed

3. **High-Definition Video Streaming:**
   - Powered by Bunny.net responsive video player
   - Each lesson record specifies a `bunnyID` (e.g. `a332cfc3-37f5-4e1b-a558-5d7c14ad167f` or `58d65542-...`)
   - Embed URL pattern:
     $$\text{https://iframe.mediadelivery.net/embed/330113/}\{\text{bunnyID}\}?\text{autoplay=false}$$

---

## 2. Admin Media Upload Workflow

When an administrator uploads a new banner image, PDF note, or thumbnail:

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrator
    participant Form as Admin Form (Lo / Uc)
    participant BFF as Gateway (:3001)
    participant Host as Production Portal

    Admin->>Form: Selects image/PDF file
    Form->>BFF: POST /api/upload (multipart/form-data)
    BFF->>Host: Forward POST /api/upload with Bearer token
    Host-->>BFF: 200 OK { status: true, path: "upload/17799...", url: "https://portal..." }
    BFF-->>Form: 200 OK { status: true, path: "upload/17799..." }
    Form->>Admin: Displays live preview thumbnail
```

---

## 3. On-The-Fly Asset Fallback Caching

To guarantee smooth offline development and eliminate broken images:
1. `server/index.js` checks if the requested file exists in `public/assets/upload/`.
2. If missing, it fetches the original asset from `https://portal.pratyakshayurveda.in/upload/<filename>`.
3. The downloaded buffer is saved to disk and served immediately with the correct MIME type (`image/jpeg`, `image/png`, `application/pdf`).

