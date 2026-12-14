import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/25.js', 'utf8');

// Find all occurrences of strings starting with /api/ or containing api/
const apiMatches = content.match(/['"`](\/api\/[^'"`]+)['"`]/g) || [];
const cleaned = Array.from(new Set(apiMatches.map(m => m.replace(/['"`]/g, ''))));

console.log('Total unique api endpoints found in 25.js:', cleaned.length);
cleaned.sort().forEach(ep => console.log(ep));
