import fs from 'fs';

const mainContent = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');

// Look for where qi is defined as a component
// In Angular Ivy: qi.ɵcmp = e.Xpm({ ... }) or similar
const cmpIdx = mainContent.indexOf('type:qi');
console.log('type:qi index:', cmpIdx);

if (cmpIdx !== -1) {
  const start = Math.max(0, cmpIdx - 1000);
  const end = Math.min(mainContent.length, cmpIdx + 3000);
  console.log(mainContent.slice(start, end));
} else {
  // Let's find component:qi in route definition and trace qi
  const routeIdx = mainContent.indexOf('component:qi');
  console.log('component:qi index:', routeIdx);
  // find qi declaration before routeIdx
  const sub = mainContent.slice(0, routeIdx);
  const lastQiDecl = sub.lastIndexOf('class qi');
  const lastQiLet = sub.lastIndexOf('let qi=');
  console.log('last class qi:', lastQiDecl, 'last let qi:', lastQiLet);
  if (lastQiDecl !== -1) {
    console.log(mainContent.slice(lastQiDecl, lastQiDecl + 2000));
  } else if (lastQiLet !== -1) {
    console.log(mainContent.slice(lastQiLet, lastQiLet + 2000));
  }
}

