import fs from 'fs';

const mainJs = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');

const matches = mainJs.match(/.{0,150}getVideosByChapterId.{0,250}/g);
console.log('getVideosByChapterId matches:');
(matches || []).forEach(m => console.log('-->', m.trim()));

const matches2 = mainJs.match(/.{0,150}video\/chapter\/.{0,250}/g);
console.log('\nvideo/chapter matches:');
(matches2 || []).forEach(m => console.log('-->', m.trim()));

