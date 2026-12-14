import fs from 'fs';

const content = fs.readFileSync('reference/original-student-dashboard/app-student_def.js', 'utf-8');

// Find selectors:[["app-student"]]
const selIdx = content.indexOf('selectors:[["app-student"]]');
console.log('selIdx in slice:', selIdx);

// Look around selIdx
const cmpDef = content.slice(selIdx - 500, selIdx + 3000);
console.log(cmpDef);

