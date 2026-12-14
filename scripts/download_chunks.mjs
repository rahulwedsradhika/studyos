import fs from 'fs';
import path from 'path';

const chunkIds = ['common.js', '454.js', '477.js', '25.js', '735.js', '566.js'];

async function downloadChunks() {
  const dir = 'temp_discovery/bundles';
  for (const c of chunkIds) {
    const url = `https://pratyakshayurveda.in/${c}`;
    try {
      const res = await fetch(url);
      if (res.ok) {
        const text = await res.text();
        fs.writeFileSync(path.join(dir, c), text, 'utf-8');
        console.log(`Saved ${c} (${text.length} chars)`);
      } else {
        console.warn(`Failed ${c}: ${res.status}`);
      }
    } catch (e) {
      console.error(`Error ${c}:`, e.message);
    }
  }
}

downloadChunks();

