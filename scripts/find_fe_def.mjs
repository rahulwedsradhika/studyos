import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');
const feIdx = content.indexOf('path:"student",canActivate:[Fe]');

// Search backwards for Fe=( or class Fe or function Fe
let searchPos = feIdx;
while (searchPos > 0) {
  const match = content.lastIndexOf('Fe=', searchPos);
  if (match === -1) break;
  // check if it's let Fe= or var Fe= or ,Fe=
  const prefix = content.slice(Math.max(0, match - 10), match);
  if (prefix.includes('let ') || prefix.includes('var ') || prefix.includes(',')) {
    console.log(`Found Fe= at ${match}:`);
    console.log(content.slice(match, match + 400));
    break;
  }
  searchPos = match - 1;
}

