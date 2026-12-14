import fs from 'fs';

const main = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Find all occurrences of path: "..."
const routeMatches = [];
const regex = /\{path\s*:\s*["']([^"']*)["']\s*,\s*(?:component\s*:\s*([a-zA-Z0-9_$]+)|loadChildren\s*:\s*([^}]+)|redirectTo\s*:\s*["']([^"']*)["'])/g;
let m;
while ((m = regex.exec(main)) !== null) {
  routeMatches.push({
    full: m[0],
    path: m[1],
    component: m[2] || null,
    loadChildren: m[3] || null,
    redirectTo: m[4] || null
  });
}

console.log(`Found ${routeMatches.length} route configurations:`);
routeMatches.forEach(r => console.log(JSON.stringify(r)));

fs.writeFileSync('temp_discovery/routes_detailed.json', JSON.stringify(routeMatches, null, 2));

