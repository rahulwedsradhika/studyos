import fs from 'fs';

const mainJs = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');

const idx = mainJs.indexOf('examSummary:"test-response/student/summary/"');
console.log('--- ENTIRE OBJECT MAP ---');
console.log(mainJs.slice(Math.max(0, idx - 1200), idx + 1800));

