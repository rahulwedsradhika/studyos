import fs from 'fs';
import path from 'path';

async function main() {
  const url = 'https://pratyakshayurveda.in/';
  const res = await fetch(url);
  const html = await res.text();
  
  if (!fs.existsSync('temp_discovery')) {
    fs.mkdirSync('temp_discovery', { recursive: true });
  }
  fs.writeFileSync('temp_discovery/index.html', html, 'utf-8');
  console.log('Saved temp_discovery/index.html, length:', html.length);
  
  // Extract all script tags
  const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  console.log('\n--- SCRIPT TAGS ---');
  while ((match = scriptRegex.exec(html)) !== null) {
    const full = match[0];
    const srcMatch = full.match(/src=["']([^"']+)["']/i);
    if (srcMatch) {
      console.log('Script src:', srcMatch[1]);
    } else {
      console.log('Inline script snippet:', match[1].slice(0, 100).trim());
    }
  }

  // Extract all stylesheets
  console.log('\n--- STYLESHEET / LINK TAGS ---');
  const linkRegex = /<link\b[^>]*>/gi;
  while ((match = linkRegex.exec(html)) !== null) {
    console.log(match[0]);
  }

  // Look for root component tag (e.g., <app-root>)
  console.log('\n--- ROOT TAG SEARCH ---');
  const appRoot = html.match(/<([a-z0-9-]+)[^>]*>[\s\S]*?<\/\1>/i);
  if (appRoot) {
    console.log('Found top custom tag:', appRoot[0].slice(0, 300));
  }
}

main().catch(console.error);

