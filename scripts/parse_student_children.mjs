import fs from 'fs';

const content = fs.readFileSync('reference/original-student-dashboard/extracted_student_routes.js', 'utf-8');
const lines = content.slice(0, 3000);

// Let's parse all routes under children:
const childrenIdx = content.indexOf('children:[');
const endChildrenIdx = content.indexOf(']},{path:', childrenIdx);
const childrenStr = content.slice(childrenIdx, endChildrenIdx + 2);

console.log('--- ALL STUDENT CHILDREN ROUTES ---');
const pathRegex = /path:\s*['"]([^'"]*)['"]/g;
let match;
const discoveredPaths = [];
while ((match = pathRegex.exec(childrenStr)) !== null) {
  discoveredPaths.push(match[1]);
}
console.log(discoveredPaths);

fs.writeFileSync('reference/original-student-dashboard/all_student_child_paths.json', JSON.stringify(discoveredPaths, null, 2));

