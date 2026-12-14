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

  // 1. Mobile iPhone (390x844) Light Mode
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '01_mobile_round_logo_with_signin_light.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 01_mobile_round_logo_with_signin_light.png');

  // 2. Mobile Narrow (360x740 - Galaxy S) Light Mode
  await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '02_mobile_narrow_360_with_signin.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 02_mobile_narrow_360_with_signin.png');

  // 3. Mobile iPhone (390x844) Dark Mode
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '03_mobile_round_logo_with_signin_dark.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 03_mobile_round_logo_with_signin_dark.png');

  // 4. Open Mobile Drawer (Dark Mode)
  await page.click('.v3-mobile-toggle');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '04_mobile_drawer_round_logo_dark.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 04_mobile_drawer_round_logo_dark.png');

  // Close drawer
  await page.click('.v3-drawer-close-btn');
  await new Promise(r => setTimeout(r, 400));

  // 5. iPad Portrait (768x1024)
  await page.setViewport({ width: 768, height: 1024 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '05_ipad_portrait_header_with_signin.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 05_ipad_portrait_header_with_signin.png');

  // 6. Desktop (1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '06_desktop_header_round_logo.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 06_desktop_header_round_logo.png');

  // Verify computed layout metrics on 390px mobile
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  const metrics = await page.evaluate(() => {
    const pill = document.querySelector('.v3-header-pill');
    const logo = document.querySelector('.v3-brand-logo-round');
    const signin = document.querySelector('.v3-header-signin-btn');
    const cta = document.querySelector('.v3-header-cta');
    const toggle = document.querySelector('.v3-theme-btn');
    const menu = document.querySelector('.v3-mobile-toggle');
    return {
      pillWidth: pill ? pill.getBoundingClientRect().width : 0,
      pillHeight: pill ? pill.getBoundingClientRect().height : 0,
      logoVisible: !!logo,
      logoWidth: logo ? logo.getBoundingClientRect().width : 0,
      signinVisible: !!signin && getComputedStyle(signin).display !== 'none',
      signinWidth: signin ? signin.getBoundingClientRect().width : 0,
      ctaWidth: cta ? cta.getBoundingClientRect().width : 0,
      ctaHeight: cta ? cta.getBoundingClientRect().height : 0,
      toggleVisible: !!toggle,
      menuVisible: !!menu
    };
  });
  console.log('Mobile Header Metrics (390px viewport):', metrics);

  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
