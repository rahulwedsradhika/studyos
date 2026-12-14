import fs from 'fs';
import path from 'path';

const bundleDir = 'temp_discovery/bundles';
const files = fs.readdirSync(bundleDir).filter(f => f.endsWith('.js'));

console.log('Searching for student routing and components in bundles...');

for (const f of files) {
  const filePath = path.join(bundleDir, f);
  const content = fs.readFileSync(filePath, 'utf-8');
  
  // Search for path: "student" or path: 'student'
  const routeRegex = /path:\s*['"]student['"][^}]*/g;
  let match;
  while ((match = routeRegex.exec(content)) !== null) {
    console.log(`Found in ${f}:`);
    console.log(content.slice(Math.max(0, match.index - 100), Math.min(content.length, match.index + 300)));
    console.log('---');
  }

  // Also search for StudentModule, StudentComponent, StudentDashboardComponent
  const compRegex = /[A-Za-z0-9_$]+Student[A-Za-z0-9_$]*(?:Component|Module|Routing)/g;
  const comps = new Set(content.match(compRegex) || []);
  if (comps.size > 0) {
    console.log(`Components in ${f}:`, Array.from(comps));
  }
}

