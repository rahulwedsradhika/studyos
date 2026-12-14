import fs from 'fs';

const mainJs = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');
const selIdx = mainJs.indexOf('selectors:[["app-studentdashboard"]]');

// Look for styles: in app-studentdashboard
const slice = mainJs.slice(selIdx, selIdx + 3000);
const stylesMatch = slice.match(/styles:\s*(\[[^\]]+\])/);
if (stylesMatch) {
  console.log('app-studentdashboard styles:', stylesMatch[1]);
} else {
  console.log('No inline styles on app-studentdashboard component.');
}

// Check where dashboardCard is defined
const dashCardIdx = mainJs.indexOf('dashboardCard');
console.log('dashboardCard index in main.js:', dashCardIdx);
if (dashCardIdx !== -1) {
  console.log(mainJs.slice(dashCardIdx - 200, dashCardIdx + 200));
}
