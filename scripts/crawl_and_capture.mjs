import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'https://pratyakshayurveda.in';

const routes = [
  { name: 'home', path: '/' },
  { name: 'about_us', path: '/about-us' },
  { name: 'courses', path: '/courses' },
  { name: 'course_detail', path: '/courses/69f30ebda08eda4f22febd85' },
  { name: 'course_category', path: '/course-category' },
  { name: 'faculty', path: '/faculty' },
  { name: 'results', path: '/results' },
  { name: 'students_review', path: '/students-review' },
  { name: 'latest_news', path: '/latest-news' },
  { name: 'contact_us', path: '/contact-us' },
  { name: 'vision', path: '/vision' },
  { name: 'books', path: '/books' },
  { name: 'researches', path: '/researches' },
  { name: 'privacy', path: '/privacy' },
  { name: 'terms', path: '/terms' },
  { name: 'cart', path: '/cart' },
  { name: 'checkout', path: '/checkout' },
  { name: 'login', path: '/login' }
];

async function run() {
  const screenshotDir = 'discovery_screenshots';
  const htmlDir = 'discovery_html';
  const networkDir = 'discovery_network';
  fs.mkdirSync(screenshotDir, { recursive: true });
  fs.mkdirSync(htmlDir, { recursive: true });
  fs.mkdirSync(networkDir, { recursive: true });

  const networkLog = [];

  console.log('Launching Chrome...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-web-security',
      '--remote-debugging-port=9222',
      '--window-size=1440,900'
    ]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  page.on('response', async (res) => {
    const url = res.url();
    const status = res.status();
    const type = res.request().resourceType();
    
    if (url.includes('api/') || url.includes('.json') || (type === 'xhr' || type === 'fetch')) {
      let body = null;
      try {
        body = await res.text();
      } catch (e) {}
      networkLog.push({ url, status, type, bodyPreview: body ? body.slice(0, 500) : null });
      if (url.includes('portal.pratyakshayurveda.in/api/') && body) {
        try {
          const parsed = JSON.parse(body);
          const safeName = url.replace(/https?:\/\/[^\/]+\/api\//, '').replace(/[^a-zA-Z0-9_-]/g, '_');
          fs.writeFileSync(path.join(networkDir, `${safeName}.json`), JSON.stringify(parsed, null, 2), 'utf-8');
        } catch (e) {}
      }
    }
  });

  for (const route of routes) {
    const targetUrl = `${BASE_URL}${route.path}`;
    console.log(`\nNavigating to ${route.name} (${targetUrl})...`);
    try {
      await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 25000 });
      // wait extra 2 seconds for Angular render and animations
      await new Promise(r => setTimeout(r, 2000));

      const screenshotPath = path.join(screenshotDir, `${route.name}_desktop.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`  Screenshot saved to ${screenshotPath}`);

      const html = await page.content();
      const htmlPath = path.join(htmlDir, `${route.name}.html`);
      fs.writeFileSync(htmlPath, html, 'utf-8');
      console.log(`  HTML saved (${html.length} chars)`);
    } catch (err) {
      console.error(`  Error on ${route.name}:`, err.message);
    }
  }

  // Also capture mobile screenshot for home
  try {
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.goto(BASE_URL, { waitUntil: 'networkidle2', timeout: 25000 });
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: path.join(screenshotDir, 'home_mobile.png'), fullPage: true });
    console.log('Saved home_mobile.png');
  } catch (err) {
    console.error('Error on mobile screenshot:', err.message);
  }

  fs.writeFileSync('discovery_network/network_summary.json', JSON.stringify(networkLog, null, 2), 'utf-8');
  await browser.close();
  console.log('Discovery crawl complete!');
}

run().catch(console.error);

