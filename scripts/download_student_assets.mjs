import fs from 'fs';
import path from 'path';

const imagesToDownload = [
  'assets/images/svg-icon/custom-14.svg',
  'assets/images/logo-dark-text.png',
  'assets/images/logo-light-text.png',
  'assets/images/webimg.png',
  'assets/images/instructor-profile-bg.jpg',
  'assets/js/fullScreen.js',
  'assets/js/sidenav.js'
];

async function downloadAssets() {
  for (const relPath of imagesToDownload) {
    const url = `https://pratyakshayurveda.in/${relPath}`;
    const outPath = path.join('public', relPath);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });

    try {
      const res = await fetch(url);
      if (res.ok) {
        const buffer = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(outPath, buffer);
        console.log(`Downloaded ${url} -> ${outPath} (${buffer.length} bytes)`);
      } else {
        console.log(`Failed to fetch ${url}: HTTP ${res.status}`);
      }
    } catch (e) {
      console.log(`Error fetching ${url}: ${e.message}`);
    }
  }
}

downloadAssets().catch(console.error);

