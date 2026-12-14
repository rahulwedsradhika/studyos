import fs from 'fs';

const mainJs = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');
const selIdx = mainJs.indexOf('selectors:[["app-studentdashboard"]]');

const slice = mainJs.slice(selIdx, selIdx + 3000);
const stylesMatch = slice.match(/styles:\s*\["([^"]+)"\]/);
if (stylesMatch) {
  console.log('ALL STYLES FOR app-studentdashboard:');
  console.log(stylesMatch[1]);
} else {
  // search styles:
  const sIdx = slice.indexOf('styles:');
  console.log('styles: snippet:');
  console.log(slice.slice(sIdx, sIdx + 1000));
}
