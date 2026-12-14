import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

function extractComponentDef(selector, idx) {
  // Look backwards from idx for the class definition or start of component
  const start = Math.max(0, idx - 8000);
  const end = Math.min(content.length, idx + 25000);
  const slice = content.slice(start, end);

  // find \u0275cmp or ɵcmp near idx
  // Let's write the whole slice to a file
  const outPath = `reference/original-student-dashboard/${selector}_def.js`;
  fs.writeFileSync(outPath, slice, 'utf-8');
  console.log(`Saved definition of ${selector} to ${outPath}`);
}

const components = [
  { name: 'app-student', idx: 275443 },
  { name: 'app-student-header', idx: 266159 },
  { name: 'app-student-sidenav', idx: 273315 },
  { name: 'app-student-footer', idx: 265075 },
  { name: 'app-studentdashboard', idx: 320855 },
  { name: 'app-student-courses', idx: 312120 },
  { name: 'app-student-tests', idx: 360848 }
];

for (const comp of components) {
  extractComponentDef(comp.name, comp.idx);
}

