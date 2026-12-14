# Allowed Origins & CDN Security Configuration

**Project:** Pratyaksh Ayurveda 2.0 Student Learning Platform  
**Target Video CDN:** Bunny.net Video Stream  
**Library ID:** `330113`  
**Configuration Reference:** Bunny Dashboard → Stream → Video Libraries → 330113 → Security  

---

## 1. Overview of Allowed Domains Security

Bunny Stream Video Library 330113 utilizes **Allowed Domains (Referrer Validation)** to prevent unauthorized hotlinking, scraping, and embedding of proprietary Ayurveda lectures on external websites.

When an embed player (`iframe.mediadelivery.net/embed/330113/...`) is loaded inside a webpage:
1. The user's browser transmits the HTTP `Referer` header indicating the host origin.
2. Bunny CDN matches the `Referer` domain against the library's **Allowed Domains** allowlist.
3. If matched, the CDN serves the video player bundle (`plyr`, `hls.js`, and video stream manifests).
4. If unmatched, Bunny CDN intercepts the request and returns an HTTP 403 Forbidden error page.

---

## 2. Environment Authorization Matrix

| Origin Hostname | Environment | Default Bunny 330113 Status | Recommended Action | Notes |
|---|---|---|---|---|
| `pratyakshayurveda.in` | Production Main | **Authorized ✓** | Retain in allowlist | Primary public student web application. |
| `portal.pratyakshayurveda.in` | Production Portal | **Authorized ✓** | Retain in allowlist | Upstream API & authenticated student portal. |
| `*.pratyakshayurveda.in` | Subdomain Wildcard | **Recommended ✓** | Add if staging subdomains exist | Supports `staging.pratyakshayurveda.in`, `preview.pratyakshayurveda.in`. |
| `localhost` | Local Development | **Authorized ✓** | Retain in allowlist | Standard development origin (`http://localhost:3001` or `http://localhost:5173`). Plays smoothly. |
| `127.0.0.1` | Local Development (Raw IP) | **Disallowed ✗** | **Optional Owner Approval** | If local testing on `127.0.0.1` is desired without redirecting, add `127.0.0.1` to Allowed Domains in Bunny Dashboard. |
| `10.x.x.x` / `192.168.x.x` | Private LAN IPs | **Disallowed ✗** | **Do Not Whitelist Arbitrary IPs** | For mobile device testing on the same Wi-Fi, map a stable hostname (e.g. `local.pratyakshayurveda.in`) or use an approved tunnel. |
| `*.trycloudflare.com` | Ephemeral Tunnels | **Disallowed ✗** | **Do Not Wildcard Broad Tunnels** | Ephemeral subdomains change on every tunnel launch. Whitelisting broad tunnels opens access to unauthorized third parties. |
| Fixed Preview Domain (e.g., `preview.pratyakshayurveda.in`) | Staging / Preview | **Recommended ✓** | Add approved fixed domain | Use Cloudflare Named Tunnels with an owner-controlled subdomain under `pratyakshayurveda.in`. |

---

## 3. Step-by-Step Instructions for the Repository Owner

To update or inspect Allowed Domains in Bunny.net:

1. **Log in** to your Bunny.net management console: [https://dash.bunny.net](https://dash.bunny.net).
2. Navigate to the left sidebar and select **Stream**.
3. Under **Video Libraries**, click on Library ID **`330113`**.
4. In the library sub-menu, click on the **Security** tab.
5. Locate the **Allowed Domains** (or **Allowed Referrers**) section:
   - Ensure `pratyakshayurveda.in` is listed.
   - Ensure `portal.pratyakshayurveda.in` is listed.
   - Ensure `localhost` is listed.
   - *(Optional for developer convenience)*: Add `127.0.0.1` if you want raw loopback IP testing without switching to `localhost`.
   - *(For preview deployments)*: Add your specific, stable preview domain (e.g., `preview.pratyakshayurveda.in`).
6. Click **Save Changes**. Changes take effect on Bunny's global edge nodes within 60–120 seconds.

---

## 4. Security Recommendations & Best Practices

- **Never Disable Allowed Domains:** Turning off domain restrictions or setting wildcard `*` allows any third party on the internet to hotlink all paid video lectures.
- **Maintain `Block Direct URL File Access` Enabled:** Ensures students cannot bypass the streaming player to directly download transcoded MP4 master files or raw HLS manifests.
- **Use Stable Hostnames for Mobile & Tablet Testing:**
  When testing on iPads, iPhones, or Android devices connected to the local network:
  Instead of accessing via raw LAN IP `http://10.62.253.232:3001`, configure a local DNS or hosts alias pointing to the development machine, or use a named Cloudflare Tunnel connected to an authorized subdomain (`staging.pratyakshayurveda.in`).

