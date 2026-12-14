import fs from 'fs';

const c = fs.readFileSync('temp_discovery/bundles/25.js', 'utf8');
const start = 1362093;
// let's print from start to where the class ends and its ɵcmp is defined
const slice = c.slice(start, start + 8000);
fs.writeFileSync('reference/original-admin/admin_dashboard_component.js', slice);
console.log('Saved admin_dashboard_component.js (' + slice.length + ' bytes)');
console.log(slice.slice(0, 3000));

