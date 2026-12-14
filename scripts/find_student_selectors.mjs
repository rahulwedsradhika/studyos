import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Find declaration of Ii and oo
// Typically: class Ii{...} or function Ii(...) or class oo{...}
// Or look for selectors: selectors:[["app-student"]] or selectors:[["app-student-dashboard"]] or similar!

const selectorsRegex = /selectors:\[\["([^"]+)"\]\]/g;
let m;
const allSelectors = [];
while ((m = selectorsRegex.exec(content)) !== null) {
  const sel = m[1];
  if (sel.includes('student') || sel.includes('dashboard') || sel.includes('sidenav') || sel.includes('header')) {
    allSelectors.push({ sel, idx: m.index });
  }
}

console.log('Relevant component selectors in main.js:');
allSelectors.forEach(s => console.log(` - ${s.sel} at ${s.idx}`));

fs.writeFileSync('reference/original-student-dashboard/selectors.json', JSON.stringify(allSelectors, null, 2));

