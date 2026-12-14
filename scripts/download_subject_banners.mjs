import fs from 'fs';
import path from 'path';

const files = [
  '1777645288643_20.png',
  '1777645309862_21.png',
  '1777645328255_23.png',
  '1777645360704_24.png',
  '1777645458643_22.png',
  '1777645372906_26.png',
  '1777645399621_25.png',
  '1777645442262_27.png'
];

async function downloadSubjectBanners() {
  for (const f of files) {
    const dest = path.resolve('public/assets/upload', f);
    if (fs.existsSync(dest)) continue;
    try {
      const url = `https://portal.pratyakshayurveda.in/upload/${f}`;
      const res = await fetch(url);
      if (res.ok) {
        fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
        console.log('Downloaded:', f);
      } else {
        console.warn('Failed:', f, res.status);
      }
    } catch (e) {
      console.error('Error:', f, e.message);
    }
  }
}

downloadSubjectBanners();

