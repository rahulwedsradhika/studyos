import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');
const idx = content.indexOf('getChapterById(');
console.log(content.substring(idx - 200, idx + 300));
