import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');
const selIdx = content.indexOf('selectors:[["app-studentdashboard"]]');

// Look 3000 chars before selIdx for function Yl(...)
const slice = content.slice(selIdx - 3000, selIdx);
console.log(slice);

fs.writeFileSync('reference/original-student-dashboard/Yl_template_definition.js', slice);

