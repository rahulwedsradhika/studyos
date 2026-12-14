import fs from 'fs';
import path from 'path';

const bundleDir = 'temp_discovery/bundles';
const files = fs.readdirSync(bundleDir).filter(f => f.endsWith('.js'));

for (const file of files) {
  const content = fs.readFileSync(path.join(bundleDir, file), 'utf8');
  console.log(`\n================ FILE: ${file} (${(content.length / 1024 / 1024).toFixed(2)} MB) ================`);

  // Search for http method calls: this.http.get, this.http.post, etc.
  const httpRegex = /this\.http\.(get|post|put|delete)\(([^,\)]+)/g;
  let match;
  const calls = new Set();
  while ((match = httpRegex.exec(content)) !== null) {
    calls.add(`${match[1].toUpperCase()} ${match[2].trim()}`);
  }
  if (calls.size > 0) {
    console.log(`Found ${calls.size} HTTP calls:`);
    for (const c of [...calls]) {
      console.log('  ', c);
    }
  }

  // Search for apiUrl, baseUrl, portal, etc.
  const urls = content.match(/https?:\/\/[a-zA-Z0-9_\-\.\/]+/g) || [];
  const relevantUrls = [...new Set(urls)].filter(u => u.includes('pratyakshayurveda') || u.includes('api') || u.includes('bunny') || u.includes('mediadelivery') || u.includes('video') || u.includes('stream'));
  if (relevantUrls.length > 0) {
    console.log('Relevant URLs:');
    for (const u of relevantUrls) {
      console.log('  ', u);
    }
  }
}

