import fs from 'fs';

const mainContent = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');
console.log('Read main.js, total length:', mainContent.length);

// 1. Look for environment configs / API URLs
console.log('\n--- API / BACKEND URLs ---');
const urlRegex = /https?:\/\/[a-zA-Z0-9.-]+(?::[0-9]+)?(?:\/[a-zA-Z0-9_.~%!$&'()*+,;=:@/-]*)?/g;
const allUrls = Array.from(new Set(mainContent.match(urlRegex) || []));
const relevantUrls = allUrls.filter(u => 
  !u.includes('w3.org') && 
  !u.includes('google') && 
  !u.includes('gstatic') && 
  !u.includes('schema.org') &&
  !u.includes('cloudflare') &&
  !u.includes('jsdelivr') &&
  !u.includes('cdnjs') &&
  !u.includes('interakt') &&
  !u.includes('facebook') &&
  !u.includes('twitter') &&
  !u.includes('whatsapp') &&
  !u.includes('youtube') &&
  !u.includes('instagram')
);
console.log('Relevant URLs found:');
relevantUrls.forEach(u => console.log('  ', u));

// 2. Look for Angular Route configurations
console.log('\n--- ROUTES ---');
// In Angular, routes are defined as {path:"...", ...} or {path:'...', ...}
const routeRegex = /path\s*:\s*["']([^"']*)["']/g;
const routes = new Set();
let match;
while ((match = routeRegex.exec(mainContent)) !== null) {
  const p = match[1];
  if (p && !p.includes('/') && !p.includes(' ') && p.length < 50) {
    routes.add(p);
  } else if (p && p.length < 60) {
    routes.add(p);
  }
}
console.log('Discovered Route Paths:');
Array.from(routes).sort().forEach(r => console.log('  /' + r));

// 3. Look for API endpoints like /api/... or endpoints with http
console.log('\n--- API ENDPOINTS ---');
const apiRegex = /["'](\/(?:api|v1|v2|auth|user|student|course|admin|payment|exam|test|subject|faculty|blog|review|cart|order)[^"']*)["']/g;
const apiEndpoints = new Set();
while ((match = apiRegex.exec(mainContent)) !== null) {
  apiEndpoints.add(match[1]);
}
console.log('Discovered API endpoints:');
Array.from(apiEndpoints).sort().forEach(e => console.log('  ' + e));

// 4. Save results to a report file
fs.writeFileSync('temp_discovery/bundle_analysis.json', JSON.stringify({
  relevantUrls,
  routes: Array.from(routes).sort(),
  apiEndpoints: Array.from(apiEndpoints).sort()
}, null, 2));

console.log('\nSaved analysis to temp_discovery/bundle_analysis.json');

