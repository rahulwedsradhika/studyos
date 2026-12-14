import fs from 'fs';

const html = fs.readFileSync('discovery_html/home.html', 'utf-8');

// Extract all <a href="..."> links
const hrefMatches = Array.from(html.matchAll(/<a\b[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi));
console.log(`--- DISCOVERED LINKS ON HOMEPAGE (${hrefMatches.length} total) ---`);
const links = [];
for (const m of hrefMatches) {
  const href = m[1];
  const text = m[2].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
  links.push({ href, text });
}
const uniqueLinks = Array.from(new Set(links.map(l => `${l.href} => "${l.text}"`)));
uniqueLinks.forEach(l => console.log('  ', l));

// Extract all <img> src
const imgMatches = Array.from(html.matchAll(/<img\b[^>]*src=["']([^"']*)["'][^>]*>/gi));
console.log(`\n--- IMAGES ON HOMEPAGE (${imgMatches.length} total) ---`);
const images = Array.from(new Set(imgMatches.map(m => m[1])));
images.forEach(img => console.log('  ', img));

// Extract all sections and headers (h1, h2, h3, h4)
console.log('\n--- HEADINGS ON HOMEPAGE ---');
const hMatches = Array.from(html.matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi));
hMatches.forEach(m => {
  const level = m[1];
  const text = m[2].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
  if (text) console.log(`  <${level}>: ${text}`);
});

fs.writeFileSync('temp_discovery/home_extracted.json', JSON.stringify({
  links: uniqueLinks,
  images,
  headings: hMatches.map(m => ({ tag: m[1], text: m[2].replace(/<[^>]+>/g, '').trim() }))
}, null, 2));

