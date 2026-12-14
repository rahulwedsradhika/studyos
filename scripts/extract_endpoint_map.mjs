import fs from 'fs';

const mainJs = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');

const idx = mainJs.indexOf('notesByChapter:"notes/chapter/"');
if (idx !== -1) {
  console.log('--- SURROUNDING CODE (1000 chars) ---');
  console.log(mainJs.slice(Math.max(0, idx - 400), idx + 800));
}

