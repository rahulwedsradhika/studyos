import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

function decompileComponent(selector) {
  const selStr = `selectors:[["${selector}"]]`;
  const selIdx = content.indexOf(selStr);
  if (selIdx === -1) {
    console.error(`Selector not found: ${selector}`);
    return;
  }

  // Find the class definition start before selIdx
  const classStart = content.lastIndexOf('class ', selIdx);
  // Find consts:[...]
  const constsMatch = content.slice(selIdx).match(/consts:(\[[\s\S]*?\]),\s*template:/);
  // Find template:function(t,s){...}
  const templateMatch = content.slice(selIdx).match(/template:function\((\w+),(\w+)\)\{([\s\S]*?)\}(?:,\s*dependencies|\}\);)/);

  console.log(`\n========================================`);
  console.log(`COMPONENT: ${selector}`);
  console.log(`Found at index: ${selIdx}`);

  // Extract constructor and methods
  const classBody = content.slice(classStart, selIdx);
  fs.writeFileSync(`reference/original-student-dashboard/${selector}_class.js`, classBody);

  if (constsMatch) {
    fs.writeFileSync(`reference/original-student-dashboard/${selector}_consts.json`, constsMatch[1]);
    console.log(`Consts saved (${constsMatch[1].length} bytes)`);
  }
  if (templateMatch) {
    fs.writeFileSync(`reference/original-student-dashboard/${selector}_template.js`, templateMatch[3]);
    console.log(`Template saved (${templateMatch[3].length} bytes)`);
  }
}

decompileComponent('app-student-header');
decompileComponent('app-student-sidenav');
decompileComponent('app-student-footer');
decompileComponent('app-studentdashboard');

