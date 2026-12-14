import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Find Fe = or let Fe = or class Fe
const feIdx = content.indexOf('path:"student",canActivate:[Fe]');
console.log('feIdx:', feIdx);

// Look for let Fe= or Fe=
const m = content.match(/(?:let\s+Fe\s*=\s*|class\s+Fe\s*\{)[\s\S]{1,1000}/);
if (m) {
  console.log('Fe match:');
  console.log(m[0].slice(0, 500));
} else {
  // search Fe=
  const idx = content.indexOf('let Fe=');
  console.log('let Fe= at', idx);
  if (idx !== -1) {
    console.log(content.slice(idx, idx + 600));
  }
}

