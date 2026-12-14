import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');
const studentIdx = content.indexOf('path:"student"');

// find next top level path after student
const nextPathIdx = content.indexOf('},{path:"admin"', studentIdx);
console.log('Next path idx:', nextPathIdx);

const studentSlice = content.slice(studentIdx, nextPathIdx > 0 ? nextPathIdx : studentIdx + 15000);

const pathRegex = /path:\s*['"]([^'"]*)['"]/g;
let m;
const paths = [];
while ((m = pathRegex.exec(studentSlice)) !== null) {
  paths.push(m[1]);
}
console.log('Discovered student routes:');
paths.forEach(p => console.log(' - ' + p));

fs.writeFileSync('reference/original-student-dashboard/all_student_routes.json', JSON.stringify(paths, null, 2));

