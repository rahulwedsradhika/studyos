import fs from 'fs';
import path from 'path';

const iconFiles = [
  'assets/icons/font-awesome/css/font-awesome.css',
  'assets/icons/themify-icons/themify-icons.css',
  'assets/icons/glyphicons/glyphicon.css',
  'assets/icons/Ionicons/css/ionicons.css',
  'assets/icons/iconsmind/style.css',
  'assets/icons/icomoon/style.css',
  'assets/icons/themify-icons/fonts/themify.woff',
  'assets/icons/themify-icons/fonts/themify.ttf',
  'assets/icons/iconsmind/fonts/iconsmind.woff',
  'assets/icons/iconsmind/fonts/iconsmind.ttf',
  'assets/icons/icomoon/fonts/icomoon.woff',
  'assets/icons/icomoon/fonts/icomoon.ttf'
];

async function downloadIcons() {
  for (const f of iconFiles) {
    const url = `https://pratyakshayurveda.in/${f}`;
    const out = path.join('public', f);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    try {
      const res = await fetch(url);
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(out, buf);
        console.log(`Downloaded ${f} (${buf.length} bytes)`);
      } else {
        console.log(`Failed to fetch ${url}: HTTP ${res.status}`);
      }
    } catch (e) {
      console.log(`Error ${f}: ${e.message}`);
    }
  }
}

downloadIcons().catch(console.error);

