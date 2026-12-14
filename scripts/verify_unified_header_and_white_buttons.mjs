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

  // 1. Desktop Light Mode Top
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('pratyaksh_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '01_unified_yellow_header_light_desktop.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 01_unified_yellow_header_light_desktop.png');

  // 2. Desktop Light Mode Scrolled
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '02_unified_yellow_header_light_scrolled.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 02_unified_yellow_header_light_scrolled.png');

  // 3. Desktop Dark Mode Top (Verifying Yellow Header + White "Classroom Sign In" button)
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    localStorage.setItem('pratyaksh_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '03_unified_yellow_header_dark_desktop.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 03_unified_yellow_header_dark_desktop.png');

  // 4. Desktop Dark Mode Scrolled
  await page.evaluate(() => window.scrollTo({ top: 450, behavior: 'instant' }));
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '04_unified_yellow_header_dark_scrolled.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 04_unified_yellow_header_dark_scrolled.png');

  // 5. Desktop Dark Mode Pricing Section (White buttons on standard tiers)
  await page.evaluate(() => {
    const el = document.getElementById('pricing');
    if (el) el.scrollIntoView({ behavior: 'instant' });
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '05_dark_mode_pricing_white_buttons.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 05_dark_mode_pricing_white_buttons.png');

  // 6. Mobile Dark Mode Top (Directly matching user screenshot media_1794630078213_6411b72b.jpg)
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '06_mobile_dark_yellow_header_white_button.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 06_mobile_dark_yellow_header_white_button.png');

  // 7. Onboarding in Dark Mode
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/onboarding?plan=6months', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('pratyaksh_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '07_dark_mode_onboarding_white_buttons.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 07_dark_mode_onboarding_white_buttons.png');

  // Inspect computed styles
  const styles = await page.evaluate(() => {
    const headerPill = document.querySelector('.v3-header-pill');
    const headerBg = headerPill ? getComputedStyle(headerPill).backgroundColor : 'N/A';
    return { headerBg };
  });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await new Promise(r => setTimeout(r, 400));
  const homeStyles = await page.evaluate(() => {
    const headerPill = document.querySelector('.v3-header-pill');
    const secBtn = document.querySelector('.v3-hero-actions .v3-btn-secondary');
    const priBtn = document.querySelector('.v3-hero-actions .v3-btn-primary');
    return {
      headerBg: headerPill ? getComputedStyle(headerPill).backgroundColor : 'N/A',
      secBtnBg: secBtn ? getComputedStyle(secBtn).backgroundColor : 'N/A',
      secBtnColor: secBtn ? getComputedStyle(secBtn).color : 'N/A',
      priBtnBg: priBtn ? getComputedStyle(priBtn).backgroundColor : 'N/A'
    };
  });
  console.log('Computed dark mode styles on homepage:', homeStyles);

  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});

