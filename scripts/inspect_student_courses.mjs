import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');
const selIdx = content.indexOf('selectors:[["app-student-courses"]]');

// Extract slice
const slice = content.slice(selIdx - 3000, selIdx + 3000);
fs.writeFileSync('reference/original-student-dashboard/app-student-courses_full.js', slice);

// Find consts and template
const constsMatch = content.slice(selIdx).match(/consts:(\[[\s\S]*?\]),\s*template:/);
if (constsMatch) {
  console.log('Courses consts:');
  console.log(constsMatch[1].slice(0, 1000));
}

// Find class methods
const classStart = content.lastIndexOf('class ', selIdx);
console.log('Courses class:');
console.log(content.slice(classStart, selIdx).slice(-1500));

