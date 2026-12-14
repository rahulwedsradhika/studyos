import fs from 'fs';
import path from 'path';

const fonts = [
  'assets/icons/iconsmind/icomoonca27.woff',
  'assets/icons/iconsmind/icomoonca27.ttf',
  'assets/icons/icomoon/icomoonca27.woff',
  'assets/icons/icomoon/icomoonca27.ttf'
];

async function dl() {
  for (const f of fonts) {
    const url = `https://pratyakshayurveda.in/${f}`;
    const out = path.join('public', f);
    try {
      const res = await fetch(url);
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(out, buf);
        console.log(`Downloaded ${f} (${buf.length} bytes)`);
      }
    } catch (e) {
      console.log(e.message);
    }
  }
}

dl();

