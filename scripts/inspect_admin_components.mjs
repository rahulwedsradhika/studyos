import fs from 'fs';

const chunk25 = fs.readFileSync('temp_discovery/bundles/25.js', 'utf8');

console.log('--- FINDING ADMIN ROUTING MODULE IN 25.JS ---');

// Search for RouterModule.forChild
const routerIdx = chunk25.indexOf('forChild(');
if (routerIdx !== -1) {
  console.log('Found forChild at:', routerIdx);
  console.log(chunk25.slice(routerIdx, routerIdx + 3000));
}

// Find all component class names in 25.js
const classMatches = chunk25.match(/class\s+([a-zA-Z0-9_$]+)/g) || [];
console.log('Total classes in 25.js:', classMatches.length);

// Look for AdminHeader, AdminSidebar, AdminLayout, AdminDashboard
const adminKeywords = ['header', 'sidenav', 'sidebar', 'footer', 'dashboard', 'category', 'course', 'subject'];
for (const kw of adminKeywords) {
  const regex = new RegExp(`[a-zA-Z0-9_$]*${kw}[a-zA-Z0-9_$]*`, 'gi');
  const matches = chunk25.match(regex) || [];
  const unique = [...new Set(matches.filter(m => m.length < 30))];
  console.log(`Keyword "${kw}":`, unique.slice(0, 15));
}

