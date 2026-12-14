import fs from 'fs';

const chunks = ['454.js', '477.js', '25.js', '735.js', '566.js'];

for (const c of chunks) {
  const code = fs.readFileSync(`temp_discovery/bundles/${c}`, 'utf-8');
  console.log(`\n=== Chunk ${c} (${code.length} bytes) ===`);
  // Look for module names, route paths, component names
  const routes = Array.from(code.matchAll(/path\s*:\s*["']([^"']+)["']/g)).map(m => m[1]);
  if (routes.length) {
    console.log('Routes in chunk:', Array.from(new Set(routes)));
  }
  const apis = Array.from(code.matchAll(/["'](\/(?:api|student|admin|course|test)[^"']*)["']/g)).map(m => m[1]);
  if (apis.length) {
    console.log('API strings in chunk:', Array.from(new Set(apis)).slice(0, 10));
  }
}

