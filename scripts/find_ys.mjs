import fs from 'fs';

const chunk25 = fs.readFileSync('temp_discovery/bundles/25.js', 'utf8');
const routerIdx = chunk25.indexOf('forChild(yS)');

if (routerIdx !== -1) {
  // Let's find where yS is defined
  const before = chunk25.slice(Math.max(0, routerIdx - 4000), routerIdx);
  console.log('--- DEFINITION OF yS ---');
  console.log(before);
}

