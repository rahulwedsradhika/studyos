import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

const m = content.match(/localStrg\s*[:=]\s*\{[^}]+\}/g);
console.log('localStrg matches:', m);

