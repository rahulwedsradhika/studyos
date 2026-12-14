import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');

const regex = /selectors:\[\["app-([a-zA-Z0-9_-]+)"\]\]/g;
let m;
const components = [];
while ((m = regex.exec(content)) !== null) {
  components.push({ name: m[1], index: m.index });
}
console.log('Total app- components found:', components.length);
console.log(JSON.stringify(components, null, 2));

