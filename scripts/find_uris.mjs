import fs from 'fs';

const main = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Search around categoryUri, courseUri, etc.
const matches = main.match(/[a-zA-Z0-9_$]+Uri\s*=\s*["'][^"']+["']/g) || [];
console.log('--- URI PROPERTIES ---');
matches.forEach(m => console.log(m));

// Let's also search for all string assignments in service files
const allUris = main.match(/this\.[a-zA-Z0-9_$]+Uri\s*=\s*["'][^"']+["']/g) || [];
console.log('--- THIS.URI PROPERTIES ---');
allUris.forEach(m => console.log(m));

// Let's search for "category" or "course" in string literals
const apiEndpoints = main.match(/["'](?:course|category|subject|faculty|student|banner|testimonial|review|blog|news|book|test|exam)[^"']*["']/g) || [];
console.log('--- API ENDPOINT FRAGMENTS (sample 50) ---');
Array.from(new Set(apiEndpoints)).slice(0, 50).forEach(e => console.log(e));

