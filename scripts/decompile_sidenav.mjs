import fs from 'fs';

const mainContent = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');
const sidenavIdx = mainContent.indexOf('selectors:[["app-sidenav"]]');
const slice = mainContent.slice(sidenavIdx - 500, sidenavIdx + 12000);

// Find consts array
const constsIdx = slice.indexOf('consts:');
const templateIdx = slice.indexOf('template:function');

console.log('consts slice:');
console.log(slice.slice(constsIdx, templateIdx));
console.log('\ntemplate slice:');
console.log(slice.slice(templateIdx, templateIdx + 5000));

