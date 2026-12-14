import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Find apiPath:{ or apiPath = {
const apiPathIdx = content.indexOf('apiPath:{');
console.log('apiPathIdx:', apiPathIdx);

if (apiPathIdx !== -1) {
  const slice = content.slice(apiPathIdx, apiPathIdx + 2500);
  console.log(slice);
  fs.writeFileSync('reference/original-student-dashboard/original_api_paths.json', slice);
} else {
  // Try regex
  const m = content.match(/apiPath\s*[:=]\s*\{[^}]+\}/g);
  console.log('Regex matches:', m);
}

