import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Find path:"chapter/:id",component:Zs
const chapterIdx = content.indexOf('path:"chapter/:id",component:');
console.log('chapterIdx:', chapterIdx);

const varName = content.slice(chapterIdx + 'path:"chapter/:id",component:'.length, chapterIdx + 40).split(/[,}]/)[0];
console.log('Chapter component varName:', varName);

// Look for varName = ... or let varName = or class varName
const compDefIdx = content.indexOf(`let ${varName}=`) !== -1 ? content.indexOf(`let ${varName}=`) : content.indexOf(`${varName}=`);
console.log('compDefIdx:', compDefIdx);

if (compDefIdx !== -1) {
  const slice = content.slice(compDefIdx, compDefIdx + 2000);
  console.log(slice.slice(0, 800));
  fs.writeFileSync('reference/original-student-dashboard/chapter_component_def.js', slice);
}

