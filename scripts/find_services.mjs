import fs from 'fs';

const main = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Look for baseUrl or apiUrl assignments
const urlAssignments = main.match(/(?:apiUrl|baseUrl|serverUrl|endpointUrl|HOST|API_URL|BASE_URL)\s*[:=]\s*["'][^"']+["']/gi) || [];
console.log('--- URL ASSIGNMENTS ---');
urlAssignments.forEach(a => console.log(a));

// Look for all this.http.<method>(...) patterns
const allHttp = [];
const regex = /this\.http\.(?:get|post|put|delete)\s*\(([^)]+)\)/g;
let match;
while ((match = regex.exec(main)) !== null) {
  allHttp.push(match[0].slice(0, 120));
}

console.log('\n--- HTTP CALL SAMPLES (first 40) ---');
Array.from(new Set(allHttp)).slice(0, 40).forEach(h => console.log(h));
fs.writeFileSync('temp_discovery/http_calls_all.json', JSON.stringify(Array.from(new Set(allHttp)), null, 2));

