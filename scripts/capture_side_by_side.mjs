import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const LOCAL_BASE = 'http://localhost:3001';

const routes = [
  { name: 'home', path: '/' },
  { name: 'about_us', path: '/about-us' },
  { name: 'vision', path: '/vision' },
  { name: 'course_category', path: '/course-category' },
  { name: 'courses_aiapget', path: '/courses/63745016ab8725670aed2a32' },
  { name: 'faculty', path: '/faculty' },
  { name: 'results', path: '/results' },
  { name: 'students_review', path: '/students-review' },
  { name: 'latest_news', path: '/latest-news' },
  { name: 'news_details', path: '/news-details' },
  { name: 'books', path: '/books' },
  { name: 'researches', path: '/researches' },
  { name: 'contact_us', path: '/contact-us' },
  { name: 'privacy', path: '/privacy' },
  { name: 'terms', path: '/terms' },
  { name: 'cart', path: '/cart' },
  { name: 'checkout', path: '/checkout' },
  { name: 'dashboard', path: '/dashboard' },
  { name: 'practice_mode', path: '/practice-mode' },
  { name: 'student_tests', path: '/student-tests' },
  { name: 'admin', path: '/admin' }
];

async function captureAll() {
  const outDir = 'localhost_screenshots/side_by_side';
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  for (const r of routes) {
    const url = `${LOCAL_BASE}${r.path}`;
    console.log(`Capturing ${r.name} from ${url}...`);
    try {
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 20000 });
      await new Promise(res => setTimeout(res, 1000));
      const dest = path.join(outDir, `${r.name}.png`);
      await page.screenshot({ path: dest, fullPage: true });
      console.log(`  Saved ${dest}`);
    } catch (e) {
      console.error(`  Error on ${r.name}:`, e.message);
    }
  }

  await browser.close();
  console.log('All side-by-side screenshots captured!');
}

captureAll().catch(console.error);

