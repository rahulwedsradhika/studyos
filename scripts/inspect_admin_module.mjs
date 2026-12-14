import fs from 'fs';

const mainContent = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');
const chunk25 = fs.readFileSync('temp_discovery/bundles/25.js', 'utf8');

console.log('--- 1. INSPECTING AUTH GUARD Ve & LOGIN COMPONENT yl IN main.js ---');

function searchVar(name) {
  const patterns = [
    `let ${name}=`,
    `var ${name}=`,
    `const ${name}=`,
    `class ${name}`
  ];
  for (const p of patterns) {
    const idx = mainContent.indexOf(p);
    if (idx !== -1) {
      console.log(`\n=== Found ${p} at ${idx} ===`);
      console.log(mainContent.slice(idx, idx + 800));
      return;
    }
  }
  console.log(`Could not find declaration for ${name}`);
}

searchVar('Ve');
searchVar('yl');
searchVar('qi');

console.log('\n--- 2. INSPECTING CHUNK 25 (AdminModule) ---');
console.log('Chunk 25 length:', chunk25.length);

// Find routes in chunk 25
const routeRegex = /path\s*:\s*["']([^"']*)["']/g;
let match;
const routes = [];
while ((match = routeRegex.exec(chunk25)) !== null) {
  routes.push(match[1]);
}
console.log('All routes declared in 25.js (AdminModule):', [...new Set(routes)]);

