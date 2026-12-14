import fs from 'fs';

const consts = fs.readFileSync('reference/original-student-dashboard/app-student-footer_consts.json', 'utf-8');
const template = fs.readFileSync('reference/original-student-dashboard/app-student-footer_template.js', 'utf-8');

console.log('Footer consts:', consts);
console.log('Footer template length:', template.length);

