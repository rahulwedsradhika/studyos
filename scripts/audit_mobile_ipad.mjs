import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Test 1: Mobile (iPhone 390x844) Light Mode Header & Menu
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('pratyaksh_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_mobile_light_header.png') });

  // Open mobile menu
  await page.click('.v3-mobile-toggle');
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_mobile_light_menu.png') });

  // Close menu and scroll to footer
  await page.click('.v3-mobile-drawer .v3-theme-btn');
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_mobile_light_footer.png') });

  // Test 2: iPad Portrait (768x1024)
  await page.setViewport({ width: 768, height: 1024 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_ipad_768_header.png') });

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_ipad_768_footer.png') });

  // Test 3: iPad Landscape (1024x768)
  await page.setViewport({ width: 1024, height: 768 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_ipad_1024_header.png') });

  await browser.close();
  console.log('Mobile and iPad audit captures done');
}

capture().catch(console.error);

