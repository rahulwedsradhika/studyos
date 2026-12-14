import fs from 'fs';

const mainContent = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');

// Find where Ee, yt, Jn are defined near index 264450
console.log('--- INSPECTING Ee (app-header), yt (app-sidenav), Jn (app-footer) ---');
const slice = mainContent.slice(250000, 264500);

// Let's find selector: [["app-header"]] or [["app-sidenav"]] or [["app-footer"]]
function findSelector(sel) {
  let idx = 0;
  while ((idx = mainContent.indexOf(sel, idx)) !== -1) {
    console.log(`\n=== Found selector "${sel}" at ${idx} ===`);
    console.log(mainContent.slice(idx - 200, idx + 1000));
    idx += sel.length;
  }
}

findSelector('[["app-header"]]');
findSelector('[["app-sidenav"]]');
findSelector('[["app-footer"]]');

