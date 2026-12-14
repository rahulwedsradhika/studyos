import fs from 'fs';
import path from 'path';

const files = [
  'main.js',
  'runtime.js',
  'polyfills.js',
  'scripts.js',
  'styles.css'
];

async function downloadBundles() {
  const dir = 'temp_discovery/bundles';
  fs.mkdirSync(dir, { recursive: true });

  for (const f of files) {
    const url = `https://pratyakshayurveda.in/${f}`;
    console.log(`Fetching ${url}...`);
    try {
      const res = await fetch(url);
      if (res.ok) {
        const text = await res.text();
        fs.writeFileSync(path.join(dir, f), text, 'utf-8');
        console.log(`Saved ${f} (${text.length} chars)`);
      } else {
        console.warn(`Failed to fetch ${f}: HTTP ${res.status}`);
      }
    } catch (err) {
      console.error(`Error fetching ${f}:`, err.message);
    }
  }
}

downloadBundles();

