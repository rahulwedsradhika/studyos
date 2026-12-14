# Video Streaming Deployment & Environment Configuration

**Project:** Pratyaksh Ayurveda 2.0 Student Learning Platform  
**Target Video CDN:** Bunny.net Video Stream (Library `330113`)  
**Deployment Architectures:** Local Development, Preview Deployments, Production Staging  

---

## 1. Network & Origin Configuration

### 1.1 Content Security Policy (CSP) & Frame Embedding
When deploying the student application or embedding Bunny Stream players, the host document must permit frame navigation to Bunny's embed domain. The recommended CSP directives for `index.html` or reverse proxy headers:

```http
Content-Security-Policy: 
  default-src 'self';
  script-src 'self' 'unsafe-inline' https://assets.mediadelivery.net https://cdnjs.cloudflare.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://assets.mediadelivery.net https://cdnjs.cloudflare.com;
  font-src 'self' https://fonts.gstatic.com https://fonts.bunny.net https://cdnjs.cloudflare.com;
  img-src 'self' data: blob: https://portal.pratyakshayurveda.in https://*.b-cdn.net;
  media-src 'self' blob: https://*.b-cdn.net https://commondatastorage.googleapis.com;
  frame-src 'self' https://iframe.mediadelivery.net;
  connect-src 'self' https://portal.pratyakshayurveda.in https://assets.mediadelivery.net https://*.b-cdn.net;
```

### 1.2 Referrer Policy
The application preserves origin verification headers while preventing leaking detailed URI paths:
```html
<!-- index.html default -->
<meta name="referrer" content="strict-origin-when-cross-origin">
```
Additionally, all video player iframe elements enforce:
```jsx
<iframe 
  src={normalized.url}
  referrerPolicy="strict-origin-when-cross-origin"
  allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
  allowFullScreen={true}
  title={title}
/>
```

---

## 2. API Endpoints & Production Proxying

### 2.1 Development (Vite Dev Server)
In `vite.config.js`, API requests are proxied locally:
```javascript
server: {
  port: 5173,
  host: '127.0.0.1',
  proxy: {
    '/api': {
      target: 'http://127.0.0.1:3001',
      changeOrigin: true
    },
    '/upload': {
      target: 'http://127.0.0.1:3001',
      changeOrigin: true
    }
  }
}
```

### 2.2 Production Preview / Single Express Service
In production and unified preview builds, Express serves both static frontend assets from `dist/` and the backend endpoints:
```javascript
// server/index.js
if (fs.existsSync(path.resolve('dist'))) {
  app.use(express.static(path.resolve('dist')));
}
```
All video lecture requests hit `/api/student/chapter-details/:chapterId` or `/api/video/chapter/:chapId`, which resolve authentic metadata from SQLite or upstream fallback.

### 2.3 Diagnostic Origin Verification Endpoint
The backend includes an origin validation endpoint:
```http
GET /api/video/origin-check?origin=http://localhost:3001
```
Response:
```json
{
  "status": true,
  "libraryId": "330113",
  "hostname": "localhost",
  "isAuthorized": true,
  "reason": "Origin is authorized in Bunny Stream Library 330113 Allowed Domains.",
  "allowedOrigins": [
    "localhost",
    "pratyakshayurveda.in",
    "portal.pratyakshayurveda.in"
  ],
  "suggestedAction": null
}
```

---

## 3. Recommended Cloudflare Named Tunnel Setup for Previews

Ephemeral quick tunnels (`*.trycloudflare.com`) rotate domains unpredictably on every restart, causing 403 Forbidden errors because dynamic subdomains cannot be pre-authorized in Bunny Stream.

To establish a permanent, secure preview deployment:
1. Create a **Named Cloudflare Tunnel** under the owned domain:
   ```bash
   cloudflared tunnel create pratyaksh-preview
   ```
2. Configure DNS routing for `preview.pratyakshayurveda.in`:
   ```bash
   cloudflared tunnel route dns pratyaksh-preview preview.pratyakshayurveda.in
   ```
3. Add `preview.pratyakshayurveda.in` (or wildcard `*.pratyakshayurveda.in`) into Bunny.net Stream Library 330113 Allowed Domains.
4. Run the tunnel daemon pointing to the local port:
   ```bash
   cloudflared tunnel run --url http://127.0.0.1:3001 pratyaksh-preview
   ```
5. All preview builds accessing `https://preview.pratyakshayurveda.in` will stream lectures with 100% authorization and zero 403 errors.

---

## 4. Credential & Secret Boundary Rules

- **Zero Exposure of API Keys:** Bunny Stream API keys and CDN signing tokens are strictly restricted to server-side environments. No API keys are bundled into Vite client artifacts.
- **Signed URL Handling:** If signed view token authentication is enabled in the future, the backend will sign the embed URLs server-side with an expiry timestamp, and `VideoPlayer.jsx` will preserve all token parameters intact via `normalizeVideoSource`.

