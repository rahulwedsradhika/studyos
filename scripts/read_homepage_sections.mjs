import fs from 'fs';

const html = fs.readFileSync('temp_discovery/decompiled_homepage.html', 'utf8');
const lines = html.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('<section') || l.includes('class="home-slide"') || l.includes('class="how-it-works"') || l.includes('class="section')) {
    console.log(`${idx}: ${l.trim()}`);
  }
});

