import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Find path:"chapter-details/:id",component:al
const alIdx = content.indexOf('path:"chapter-details/:id",component:');
console.log('alIdx:', alIdx);

const varName = content.slice(alIdx + 'path:"chapter-details/:id",component:'.length, alIdx + 50).split(/[,}]/)[0];
console.log('Chapter-details component varName:', varName);

const compDefIdx = content.indexOf(`let ${varName}=`) !== -1 ? content.indexOf(`let ${varName}=`) : content.indexOf(`${varName}=`);
console.log('compDefIdx:', compDefIdx);

if (compDefIdx !== -1) {
  const slice = content.slice(compDefIdx, compDefIdx + 2000);
  console.log(slice.slice(0, 800));
  fs.writeFileSync('reference/original-student-dashboard/chapter_details_component_def.js', slice);
}

