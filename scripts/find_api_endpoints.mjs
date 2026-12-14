import fs from 'fs';

const mainContent = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Find all strings containing portal.pratyakshayurveda.in or api
const matches = [];
const regex = /(?:https:\/\/portal\.pratyakshayurveda\.in\/api\/|["']\/api\/)[a-zA-Z0-9_\-\/]+/g;
let m;
while ((m = regex.exec(mainContent)) !== null) {
  matches.push(m[0]);
}

console.log('--- DIRECT API CALL PATHS ---');
const uniqueApiPaths = Array.from(new Set(matches));
uniqueApiPaths.forEach(p => console.log(p));

// Also let's inspect the Angular service definitions and HTTP methods (get, post, etc.)
// Search for HttpClient calls
const httpRegex = /this\.http\.(get|post|put|delete)\s*\(\s*(?:this\.[a-zA-Z0-9_]+\s*\+\s*)?["']([^"']+)["']/g;
const httpCalls = [];
while ((m = httpRegex.exec(mainContent)) !== null) {
  httpCalls.push(`${m[1].toUpperCase()} ${m[2]}`);
}
console.log('\n--- HTTP CLIENT CALLS ---');
Array.from(new Set(httpCalls)).forEach(c => console.log(c));

// Save detailed API report
fs.writeFileSync('temp_discovery/api_discovery.json', JSON.stringify({
  uniqueApiPaths,
  httpCalls: Array.from(new Set(httpCalls))
}, null, 2));

