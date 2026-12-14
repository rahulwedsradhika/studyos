import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Find path:"student-tests",component:Or
const testsIdx = content.indexOf('path:"student-tests",component:');
console.log('testsIdx:', testsIdx);

const varName = content.slice(testsIdx + 'path:"student-tests",component:'.length, testsIdx + 50).split(/[,}]/)[0];
console.log('Student-tests component varName:', varName);

const compDefIdx = content.indexOf(`let ${varName}=`) !== -1 ? content.indexOf(`let ${varName}=`) : content.indexOf(`${varName}=`);
console.log('compDefIdx:', compDefIdx);

if (compDefIdx !== -1) {
  const slice = content.slice(compDefIdx, compDefIdx + 2500);
  console.log(slice.slice(0, 1000));
  fs.writeFileSync('reference/original-student-dashboard/student_tests_component_def.js', slice);
}

