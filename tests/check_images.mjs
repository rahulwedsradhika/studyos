import { db } from '../server/db.js';

const rows = db.prepare('SELECT id, name, img, faculty FROM chapters WHERE length(img) > 0 LIMIT 10').all();
for (const r of rows) {
  console.log(`Chapter: ${r.name.padEnd(25)} | Img: ${r.img}`);
}
