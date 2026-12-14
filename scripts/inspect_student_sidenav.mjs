import fs from 'fs';

const consts = fs.readFileSync('reference/original-student-dashboard/app-student-sidenav_consts.json', 'utf-8');
const template = fs.readFileSync('reference/original-student-dashboard/app-student-sidenav_template.js', 'utf-8');
const classDef = fs.readFileSync('reference/original-student-dashboard/app-student-sidenav_class.js', 'utf-8');

console.log('--- app-student-sidenav consts ---');
console.log(consts);

console.log('\n--- app-student-sidenav class ---');
console.log(classDef.slice(classDef.length - 1500));

