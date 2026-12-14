import fs from 'fs';
import path from 'path';

const files = fs.readdirSync('hash_html').filter(f => f.endsWith('.html'));

const inventory = {};

for (const f of files) {
  const html = fs.readFileSync(path.join('hash_html', f), 'utf-8');
  const routeName = f.replace('.html', '');
  
  // Extract title
  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  const title = titleMatch ? titleMatch[1] : '';

  // Extract main headings
  const headings = Array.from(html.matchAll(/<(h[1-4])[^>]*>([\s\S]*?)<\/\1>/gi))
    .map(m => ({ tag: m[1], text: m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() }))
    .filter(h => h.text.length > 0 && !h.text.includes('159,673+'));

  // Extract breadcrumbs
  const breadcrumb = Array.from(html.matchAll(/<li[^>]*class=["'][^"']*breadcrumb[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi))
    .map(m => m[1].replace(/<[^>]+>/g, '').trim());

  // Extract cards or main content text snippet
  const bodyTextSnippet = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1000);

  inventory[routeName] = {
    title,
    headingsCount: headings.length,
    headingsSample: headings.slice(0, 10),
    breadcrumb,
    bodyTextSnippet: bodyTextSnippet.slice(0, 400)
  };
}

fs.writeFileSync('temp_discovery/routes_content_summary.json', JSON.stringify(inventory, null, 2));
console.log('Processed', Object.keys(inventory).length, 'rendered HTML files.');

