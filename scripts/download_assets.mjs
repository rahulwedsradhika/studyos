import fs from 'fs';
import path from 'path';
import { db } from '../server/db.js';

const uploadDir = path.resolve('public/assets/upload');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Collect all image paths from database
const imgs = new Set();
// Specific banners from user screenshots
imgs.add('1777645267248_19.png');
imgs.add('1778774858960_1719243095255_Cha. Su. 1.jpg');
imgs.add('1777646007002_30.png');
imgs.add('1779602563776_Picture2.jpg');
imgs.add('1681973180603_boos.jpg');
imgs.add('1682343484300_Picture1.png');

const subs = db.prepare("SELECT * FROM subjects").all();
subs.forEach(s => {
  if (s.img) imgs.add(s.img.replace(/^upload\//, ''));
  if (s.icon && s.icon.includes('/')) imgs.add(s.icon.replace(/^upload\//, ''));
});

const chaps = db.prepare("SELECT * FROM chapters").all();
chaps.forEach(c => {
  if (c.img) imgs.add(c.img.replace(/^upload\//, ''));
});

const papers = db.prepare("SELECT * FROM test_papers").all();
papers.forEach(p => {
  if (p.img) imgs.add(p.img.replace(/^upload\//, ''));
});

console.log(`Total unique image assets found: ${imgs.size}`);

async function downloadAll() {
  let success = 0;
  let skipped = 0;
  let failed = 0;

  for (const rawName of imgs) {
    const filename = decodeURIComponent(rawName.trim());
    if (!filename) continue;
    const dest = path.join(uploadDir, filename);
    if (fs.existsSync(dest)) {
      skipped++;
      continue;
    }

    try {
      const url = `https://portal.pratyakshayurveda.in/upload/${encodeURIComponent(filename)}`;
      const res = await fetch(url);
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(dest, buf);
        success++;
      } else {
        failed++;
      }
    } catch (e) {
      failed++;
    }
  }

  console.log(`Download summary: skipped=${skipped}, downloaded=${success}, failed=${failed}`);
}

downloadAll();

