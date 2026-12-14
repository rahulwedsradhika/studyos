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

  // ==========================================
  // 1. MOBILE (iPhone 390x844) LIGHT MODE
  // ==========================================
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('pratyaksh_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await new Promise(r => setTimeout(r, 500));

  // 1A. Mobile Header (Light)
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '01_mobile_header_single_line_light.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 01_mobile_header_single_line_light.png');

  // 1B. Mobile Drawer Open (Light)
  await page.click('.v3-mobile-toggle');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '02_mobile_drawer_apple_grade_light.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 02_mobile_drawer_apple_grade_light.png');

  // Close drawer
  await page.click('.v3-drawer-close-btn');
  await new Promise(r => setTimeout(r, 400));

  // 1C. Scroll to Footer on Mobile (Verify Smart Auto-Tuck and Clear Spacing)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '03_mobile_footer_no_overlap_light.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 03_mobile_footer_no_overlap_light.png');

  // ==========================================
  // 2. MOBILE (390x844) DARK MODE
  // ==========================================
  await page.evaluate(() => {
    localStorage.setItem('pratyaksh_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
    window.scrollTo(0, 0);
  });
  await new Promise(r => setTimeout(r, 500));

  // 2A. Mobile Header (Dark)
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '04_mobile_header_single_line_dark.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 04_mobile_header_single_line_dark.png');

  // 2B. Mobile Drawer Open (Dark)
  await page.click('.v3-mobile-toggle');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '05_mobile_drawer_apple_grade_dark.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 05_mobile_drawer_apple_grade_dark.png');

  // Close drawer
  await page.click('.v3-drawer-close-btn');
  await new Promise(r => setTimeout(r, 400));

  // ==========================================
  // 3. IPAD PORTRAIT (768x1024)
  // ==========================================
  await page.setViewport({ width: 768, height: 1024, isMobile: false });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 500));

  // 3A. iPad Portrait Header
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '06_ipad_portrait_header.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 06_ipad_portrait_header.png');

  // 3B. iPad Side Sheet Drawer Open
  await page.click('.v3-mobile-toggle');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '07_ipad_side_sheet_drawer.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 07_ipad_side_sheet_drawer.png');

  // Close drawer
  await page.click('.v3-drawer-backdrop');
  await new Promise(r => setTimeout(r, 400));

  // 3C. iPad Footer Layout (Brand Banner + 3 Equal Columns)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '08_ipad_footer_3_columns.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 08_ipad_footer_3_columns.png');

  // ==========================================
  // 4. IPAD LANDSCAPE (1024x768)
  // ==========================================
  await page.setViewport({ width: 1024, height: 768 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '09_ipad_landscape_header.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 09_ipad_landscape_header.png');

  await browser.close();
  console.log('All Mobile & iPad verifications completed successfully!');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});

