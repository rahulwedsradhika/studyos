import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');
const studentIdx = content.indexOf('path:"student"');
console.log('Student route index:', studentIdx);

// Extract 10,000 characters around this index
const slice = content.slice(studentIdx - 50, studentIdx + 4000);
fs.writeFileSync('reference/original-student-dashboard/extracted_student_routes.js', slice, 'utf-8');
console.log('Saved extracted slice to reference/original-student-dashboard/extracted_student_routes.js');
console.log(slice.slice(0, 2000));

