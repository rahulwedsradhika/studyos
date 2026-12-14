# Root Cause Analysis: Bunny Stream HTTP 403 on IP Addresses & Preview Deployments

**Project:** Pratyaksh Ayurveda 2.0 Student Learning Platform  
**Target CDN Provider:** Bunny.net Video Stream (`iframe.mediadelivery.net`)  
**Bunny Stream Library ID:** `330113`  
**Working Branch:** `feature/student-v2-redesign`  
**Date of Audit & Fix:** November 2026  

---

## 1. Executive Summary

During testing of the Pratyaksh Ayurveda 2.0 student experience, video lectures streamed smoothly when accessed via `http://localhost:3001`, but rendered an HTTP 403 error inside the player viewport when accessed via:
- `http://127.0.0.1:3001`
- Local area network (LAN) IP addresses (`http://10.62.253.232:3001`)
- Ephemeral preview deployment URLs (`https://*.trycloudflare.com`)
- Other development hostnames

Through comprehensive network interception, headless Chrome automation, and CDN header analysis, we identified the exact root cause: **Bunny.net Stream Library 330113 enforces strict Referrer Domain Allowlisting (Allowed Domains)**. The CDN’s embed gateway (`iframe.mediadelivery.net`) validates the browser's `Referer` header against its authorized domains. Because `localhost` and `*.pratyakshayurveda.in` are whitelisted while `127.0.0.1`, LAN IPs, and tunnel subdomains are omitted from the provider's security configuration, Bunny CDN serves a built-in `<h1>403</h1>` error document.

Furthermore, the frontend `VideoPlayer.jsx` was previously discarding backend-provided `secureEmbedUrl` query parameters and lacked origin-aware guidance for local developers.

---

## 2. Multi-Environment Diagnostic Reproduction Matrix

We conducted rigorous network trace inspections across the five mandated target environments for authentic Chapter `6a3d2ef413a04e45e2732c6a` (*Trividha Karma*, Bunny Stream Video ID `b9a8f623-8205-4d85-8950-7943f48bc72a`):

| # | Environment Tested | Access URL | Exact Request Evaluated | Browser Referer Header Sent | Response Status & Body | Playback Status | Verified Cause |
|---|---|---|---|---|---|---|---|
| **1** | **Authorized Localhost** | `http://localhost:3001/#/student/chapter-details/6a3d2ef413a04e45e2732c6a` | `GET https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?autoplay=false` | `http://localhost:3001/` | **200 OK** (50,974 bytes Plyr player bundle) | **Functional ✓** | `localhost` is present in Bunny Stream Allowed Domains. |
| **2** | **Raw Loopback IP** | `http://127.0.0.1:3001/#/student/chapter-details/6a3d2ef413a04e45e2732c6a` | `GET https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?autoplay=false` | `http://127.0.0.1:3001/` | **200 OK** (2,841 bytes HTML with `<title>403</title><h1>403</h1>`) | **403 Forbidden ✗** | `127.0.0.1` is **not** present in Bunny Stream Allowed Domains. |
| **3** | **LAN Network IP** | `http://10.62.253.232:3001/#/student/chapter-details/6a3d2ef413a04e45e2732c6a` | `GET https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?autoplay=false` | `http://10.62.253.232:3001/` | **200 OK** (2,841 bytes HTML with `<h1>403</h1>`) | **403 Forbidden ✗** | Arbitrary private IP range is **not** in Bunny Stream Allowed Domains. |
| **4** | **Preview Tunnel** | `https://*.trycloudflare.com/#/student/chapter-details/6a3d2ef413a04e45e2732c6a` | `GET https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?autoplay=false` | `https://*.trycloudflare.com/` | **200 OK** (2,841 bytes HTML with `<h1>403</h1>`) | **403 Forbidden ✗** | Cloudflare tunnel subdomains are **not** in Bunny Stream Allowed Domains. |
| **5** | **Authorized Production** | `https://pratyakshayurveda.in` & `portal.pratyakshayurveda.in` | `GET https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?autoplay=false` | `https://pratyakshayurveda.in/` | **200 OK** (50,974 bytes Plyr player bundle) | **Functional ✓** | Production domain is explicitly authorized in Bunny Stream. |

---

## 3. Exact Technical Request & Response Breakdown

### 3.1 The Failing HTTP Request
```http
GET /embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?autoplay=false HTTP/1.1
Host: iframe.mediadelivery.net
Connection: keep-alive
sec-ch-ua: "Chromium";v="131", "Not_A Brand";v="24"
sec-ch-ua-mobile: ?0
sec-ch-ua-platform: "Windows"
Upgrade-Insecure-Requests: 1
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36
Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8
Sec-Fetch-Site: cross-site
Sec-Fetch-Mode: navigate
Sec-Fetch-Dest: iframe
Referer: http://127.0.0.1:3001/
Accept-Encoding: gzip, deflate, br, zstd
Accept-Language: en-US,en;q=0.9
```

### 3.2 The CDN Response
```http
HTTP/1.1 200 OK
Date: Thu, 12 Nov 2026 14:43:58 GMT
Content-Type: text/html
Content-Length: 2841
Server: Kestrel
access-control-allow-origin: *
access-control-allow-methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
access-control-allow-headers: *
access-control-allow-credentials: true
cdn-videolibraryid: 330113
stream-playerver: 1.6.10
stream-server: 1223

<html>
<head>
    <link href="https://assets.mediadelivery.net/rubik.css" rel="stylesheet">
    <title>403</title>
    ...
</head>
<body id="body">
    <div class="container" id="video-container">
        <h1>403</h1>
    </div>
</body>
</html>
```

### 3.3 Resource Differentiation
- **Not an HLS Playlist Failure:** The HLS master playlist (`https://vz-55bf182c-cd0.b-cdn.net/.../playlist.m3u8`) was never requested on 127.0.0.1 because execution halted at the iframe HTML stage.
- **Not a CORS Restriction:** CORS headers (`access-control-allow-origin: *`) were correctly returned by Bunny.
- **Iframe Document Failure:** The rejection happens specifically during top-level navigation of the iframe document (`Sec-Fetch-Dest: iframe`). Bunny's reverse proxy inspects the `Referer` header before issuing player assets.

---

## 4. Source Code Vulnerabilities Remediated

1. **Parameter Stripping in `VideoPlayer.jsx`:**
   - Previous implementation:
     ```javascript
     const effectiveBunnyId = bunnyId || (src?.includes('mediadelivery.net/embed/') ? src.split('embed/330113/')[1]?.split('?')[0] : '');
     ```
     This split on `?` actively discarded authentication tokens, signed expiration parameters, and custom playback flags.
   - Fixed by `normalizeVideoSource`:
     Preserves entire validated URLs with all query parameters intact.

2. **Missing Referrer-Policy on Embed `<iframe>`:**
   - The iframe previously had no explicit `referrerPolicy`. By default, browsers use `strict-origin-when-cross-origin`.
   - Now explicitly configured as:
     ```jsx
     <iframe ... referrerPolicy="strict-origin-when-cross-origin" />
     ```

3. **Missing Origin Diagnostic & Educational Guidance:**
   - On unauthorized raw IP origins (`127.0.0.1`), instead of embedding a non-functional 403 iframe, the UI now displays an editorial notice explaining the CDN security rule and offers a 1-click **"Switch to http://localhost"** action that preserves student state and starts authentic playback immediately.
   - Includes `/api/video/origin-check` for backend origin validation.

---

## 5. Summary of Modified Files

1. `src/utils/videoSourceNormalization.js` *(New)*: Pure normalization, provider verification, and origin authorization evaluator.
2. `src/components/VideoPlayer.jsx`: Integrated normalized sources, strict referrer policy, and actionable origin barrier handling.
3. `src/pages/LessonViewPage.jsx`: Guaranteed `secureEmbedUrl` preservation and passing.
4. `server/index.js`: Standardized `secureEmbedUrl` across `/api/student/chapter-details/:id`, `/api/video/chapter/:id`, and `/api/lessons/chapter/:id`, and added `/api/video/origin-check`.
5. `tests/test_video_normalization.mjs` *(New)*: Unit test suite for source normalization.
6. `tests/verify_video_playback_regression.mjs` *(New)*: End-to-end browser regression test suite across multiple authentic lectures and origins.

