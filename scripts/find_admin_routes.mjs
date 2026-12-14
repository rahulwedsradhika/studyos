import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');

function extractContext(query, pad = 500) {
  let idx = 0;
  while ((idx = content.indexOf(query, idx)) !== -1) {
    console.log(`\n================ FOUND "${query}" at ${idx} ================`);
    const start = Math.max(0, idx - 200);
    const end = Math.min(content.length, idx + pad);
    console.log(content.slice(start, end));
    idx += query.length;
  }
}

extractContext('path:"admin"');
extractContext('path:"admin-panel"');

