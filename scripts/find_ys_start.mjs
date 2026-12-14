import fs from 'fs';

const chunk25 = fs.readFileSync('temp_discovery/bundles/25.js', 'utf8');

const matches = [
  'yS=[',
  'yS = [',
  'var yS=',
  'let yS=',
  'const yS='
];

for (const m of matches) {
  const idx = chunk25.indexOf(m);
  if (idx !== -1) {
    console.log(`Found "${m}" at ${idx}`);
    console.log(chunk25.slice(idx, idx + 2500));
    break;
  }
}

