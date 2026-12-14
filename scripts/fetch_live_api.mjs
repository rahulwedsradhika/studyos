import fs from 'fs';
import path from 'path';

const API_BASE = 'https://portal.pratyakshayurveda.in/api/';

const endpoints = [
  'category/active',
  'category',
  'course/active',
  'course',
  'faculty',
  'test-series',
  'banner',
  'banners',
  'review',
  'reviews',
  'testimonial',
  'testimonials',
  'results',
  'news',
  'blog',
  'blogs',
  'book',
  'books'
];

async function probeApi() {
  const outDir = 'temp_discovery/api_data';
  fs.mkdirSync(outDir, { recursive: true });

  const summary = {};

  for (const ep of endpoints) {
    const url = `${API_BASE}${ep}`;
    try {
      const res = await fetch(url, {
        headers: {
          'Accept': 'application/json, text/plain, */*',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      console.log(`[${res.status}] GET ${url}`);
      if (res.ok) {
        const data = await res.json();
        const safeName = ep.replace(/\//g, '_');
        fs.writeFileSync(path.join(outDir, `${safeName}.json`), JSON.stringify(data, null, 2), 'utf-8');
        summary[ep] = { status: res.status, count: Array.isArray(data) ? data.length : (data.data ? (Array.isArray(data.data) ? data.data.length : typeof data.data) : typeof data) };
      } else {
        summary[ep] = { status: res.status, text: await res.text().catch(() => '') };
      }
    } catch (err) {
      console.error(`Error on ${ep}:`, err.message);
      summary[ep] = { error: err.message };
    }
  }

  console.log('\n--- API PROBE SUMMARY ---');
  console.log(JSON.stringify(summary, null, 2));
}

probeApi().catch(console.error);

