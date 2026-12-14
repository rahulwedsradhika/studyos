import fs from 'fs';

const mainJs = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');

const idx = mainJs.indexOf('2340:');
if (idx !== -1) {
  console.log('--- MODULE 2340 (ENVIRONMENT CONFIG) ---');
  console.log(mainJs.slice(idx, idx + 1000));
}

