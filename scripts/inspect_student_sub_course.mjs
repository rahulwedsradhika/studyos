import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');
const selIdx = content.indexOf('selectors:[["app-student-sub-course"]]');

// Extract slice
const slice = content.slice(selIdx - 3000, selIdx + 3000);
fs.writeFileSync('reference/original-student-dashboard/app-student-sub-course_full.js', slice);

const constsMatch = content.slice(selIdx).match(/consts:(\[[\s\S]*?\]),\s*template:/);
if (constsMatch) {
  console.log('Sub-course consts:');
  console.log(constsMatch[1].slice(0, 1000));
}

const classStart = content.lastIndexOf('class ', selIdx);
console.log('Sub-course class:');
console.log(content.slice(classStart, selIdx).slice(-1500));

