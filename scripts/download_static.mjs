import fs from 'fs';
import path from 'path';

const assets = [
  'assets/website-assets/css/bootstrap.min.css',
  'assets/website-assets/css/style.css',
  'assets/css/style.css',
  'assets/css/vendors_css.css',
  'assets/css/skin_color.css',
  'assets/website-assets/plugins/fontawesome/css/all.min.css',
  'assets/website-assets/plugins/slick/slick.css',
  'assets/website-assets/plugins/slick/slick-theme.css',
  'favicon.png'
];

async function downloadStatic() {
  for (const a of assets) {
    const url = `https://pratyakshayurveda.in/${a}`;
    const dest = path.join('temp_discovery', a);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    try {
      const res = await fetch(url);
      if (res.ok) {
        const buffer = await res.arrayBuffer();
        fs.writeFileSync(dest, Buffer.from(buffer));
        console.log(`Saved ${a} (${buffer.byteLength} bytes)`);
      } else {
        console.warn(`Failed ${a}: HTTP ${res.status}`);
      }
    } catch (e) {
      console.error(`Error ${a}:`, e.message);
    }
  }
}

downloadStatic();

