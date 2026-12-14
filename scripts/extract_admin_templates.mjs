import fs from 'fs';

const mainContent = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');
const chunk25 = fs.readFileSync('temp_discovery/bundles/25.js', 'utf8');

// 1. Decompile app-sidenav template
const sidenavIdx = mainContent.indexOf('selectors:[["app-sidenav"]]');
console.log('--- APP-SIDENAV DEFINITION ---');
const sidenavSlice = mainContent.slice(sidenavIdx - 500, sidenavIdx + 5000);
fs.writeFileSync('reference/original-admin/app_sidenav_raw.txt', sidenavSlice);
console.log('Saved reference/original-admin/app_sidenav_raw.txt');

// 2. Decompile app-header template
const headerIdx = mainContent.indexOf('selectors:[["app-header"]]');
console.log('--- APP-HEADER DEFINITION ---');
const headerSlice = mainContent.slice(headerIdx - 500, headerIdx + 5000);
fs.writeFileSync('reference/original-admin/app_header_raw.txt', headerSlice);
console.log('Saved reference/original-admin/app_header_raw.txt');

// 3. Find component K (Admin Dashboard) in 25.js
// In yS: {path:"",component:K}
// Let's find definition of K in 25.js
const kCmpIdx = chunk25.indexOf('type:K');
console.log('--- COMPONENT K (ADMIN DASHBOARD) ---', kCmpIdx);
if (kCmpIdx !== -1) {
  const kSlice = chunk25.slice(kCmpIdx - 300, kCmpIdx + 6000);
  fs.writeFileSync('reference/original-admin/admin_dashboard_raw.txt', kSlice);
  console.log('Saved reference/original-admin/admin_dashboard_raw.txt');
}

