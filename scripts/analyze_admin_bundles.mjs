import fs from 'fs';
import path from 'path';

const bundlesDir = 'temp_discovery/bundles';
const files = fs.readdirSync(bundlesDir);

console.log('--- SCANNING BUNDLES FOR ADMIN ROUTES & MODULES ---');

for (const file of files) {
  if (!file.endsWith('.js')) continue;
  const filePath = path.join(bundlesDir, file);
  const content = fs.readFileSync(filePath, 'utf8');

  // Look for route paths containing admin
  const routeMatches = content.match(/path\s*:\s*["'][^"']*admin[^"']*["']/gi) || [];
  const componentMatches = content.match(/[a-zA-Z0-9_$]+Component/g) || [];
  const adminComponents = [...new Set(componentMatches.filter(c => c.toLowerCase().includes('admin')))];

  console.log(`\n=== File: ${file} (${(content.length / 1024).toFixed(1)} KB) ===`);
  if (routeMatches.length > 0) {
    console.log('Route matches:', routeMatches);
  }
  if (adminComponents.length > 0) {
    console.log('Admin components found:', adminComponents);
  }
}

