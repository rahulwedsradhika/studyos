import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'https://pratyakshayurveda.in/#';

const hashRoutes = [
  { name: 'home', path: '/' },
  { name: 'course_category', path: '/course-category' },
  { name: 'courses_aiapget', path: '/courses/63745016ab8725670aed2a32' },
  { name: 'courses_bams', path: '/courses/63744f0aab8725670aed2a2e' },
  { name: 'courses_graduates', path: '/courses/637452acab8725670aed2a36' },
  { name: 'courses_vaidya', path: '/courses/63745436ab8725670aed2a3a' },
  { name: 'about_us', path: '/about-us' },
  { name: 'vision', path: '/vision' },
  { name: 'faculty', path: '/faculty' },
  { name: 'results', path: '/results' },
  { name: 'students_review', path: '/students-review' },
  { name: 'latest_news', path: '/latest-news' },
  { name: 'news_details', path: '/news-details' },
  { name: 'contact_us', path: '/contact-us' },
  { name: 'privacy', path: '/privacy' },
  { name: 'terms', path: '/terms' },
  { name: 'cart', path: '/cart' },
  { name: 'login', path: '/auth/login' },
  { name: 'register', path: '/auth/register' }
];

async function run() {
  const screenshotDir = 'hash_screenshots';
  const htmlDir = 'hash_html';
  fs.mkdirSync(screenshotDir, { recursive: true });
  fs.mkdirSync(htmlDir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // First open root page so Angular initializes
  console.log('Loading base application...');
  await page.goto('https://pratyakshayurveda.in/', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));

  for (const r of hashRoutes) {
    const targetUrl = `${BASE_URL}${r.path}`;
    console.log(`\nNavigating to ${r.name} -> ${targetUrl}`);
    try {
      await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 20000 });
      await new Promise(res => setTimeout(res, 2000));

      const screenshotPath = path.join(screenshotDir, `${r.name}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`  Saved screenshot: ${screenshotPath}`);

      const html = await page.content();
      const htmlPath = path.join(htmlDir, `${r.name}.html`);
      fs.writeFileSync(htmlPath, html, 'utf-8');
      console.log(`  Saved HTML: ${htmlPath} (${html.length} chars)`);
    } catch (err) {
      console.error(`  Error on ${r.name}:`, err.message);
    }
  }

  // Mobile screenshot of course category & about
  try {
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.goto('https://pratyakshayurveda.in/#/course-category', { waitUntil: 'networkidle2' });
    await new Promise(res => setTimeout(res, 1500));
    await page.screenshot({ path: path.join(screenshotDir, 'course_category_mobile.png'), fullPage: true });
  } catch (e) {}

  await browser.close();
  console.log('\nAll hash routes crawled and captured successfully!');
}

run().catch(console.error);

