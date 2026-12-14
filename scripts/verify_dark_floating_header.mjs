import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));

  // Desktop Dark scrolled down
  await page.evaluate(() => window.scrollTo(0, 700));
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '07_desktop_dark_floating_at_memberships.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 07_desktop_dark_floating_at_memberships.png');

  // Mobile Dark Drawer
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.click('.v3-mobile-toggle');
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '08_mobile_dark_drawer_order.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 08_mobile_dark_drawer_order.png');

  await browser.close();
}

run().catch(console.error);

