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

  // Test 1: Desktop Viewport (1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));

  // Check nav items order
  const navText = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('.v3-nav-links button')).map(b => b.innerText.trim());
    return items;
  });
  console.log('Desktop Nav Links Order:', navText);

  // Screenshot 1: Desktop Initial (scrollY = 0)
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '01_desktop_nav_order_initial.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 01_desktop_nav_order_initial.png');

  // Screenshot 2: Desktop Scrolled Down (scrollY = 500 - Memberships in view)
  await page.evaluate(() => window.scrollTo(0, 500));
  await new Promise(r => setTimeout(r, 400));
  const isHeaderVisibleAt500 = await page.evaluate(() => {
    const header = document.querySelector('.v3-header-wrapper');
    const pill = document.querySelector('.v3-header-pill');
    const rect = pill.getBoundingClientRect();
    return {
      top: rect.top,
      bottom: rect.bottom,
      scrolledClass: pill.classList.contains('is-scrolled'),
      visible: rect.top >= 0 && rect.bottom > 0
    };
  });
  console.log('Header Visibility at scrollY=500:', isHeaderVisibleAt500);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '02_desktop_floating_at_memberships.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 02_desktop_floating_at_memberships.png');

  // Screenshot 3: Desktop Scrolled Deep (scrollY = 1800 - Platform Pillars in view)
  await page.evaluate(() => window.scrollTo(0, 1800));
  await new Promise(r => setTimeout(r, 400));
  const isHeaderVisibleAt1800 = await page.evaluate(() => {
    const pill = document.querySelector('.v3-header-pill');
    const rect = pill.getBoundingClientRect();
    return {
      top: rect.top,
      bottom: rect.bottom,
      scrolledClass: pill.classList.contains('is-scrolled'),
      visible: rect.top >= 0 && rect.bottom > 0
    };
  });
  console.log('Header Visibility at scrollY=1800:', isHeaderVisibleAt1800);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '03_desktop_floating_at_pillars.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 03_desktop_floating_at_pillars.png');

  // Test 2: Mobile iPhone (390x844) Floating Header during Scroll
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 400));

  // Screenshot 4: Mobile Top
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '04_mobile_floating_header_top.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 04_mobile_floating_header_top.png');

  // Screenshot 5: Mobile Scrolled Down (scrollY = 600)
  await page.evaluate(() => window.scrollTo(0, 600));
  await new Promise(r => setTimeout(r, 400));
  const mobileHeaderScrolled = await page.evaluate(() => {
    const pill = document.querySelector('.v3-header-pill');
    const rect = pill.getBoundingClientRect();
    return {
      top: rect.top,
      bottom: rect.bottom,
      scrolledClass: pill.classList.contains('is-scrolled'),
      visible: rect.top >= 0 && rect.bottom > 0
    };
  });
  console.log('Mobile Header Visibility at scrollY=600:', mobileHeaderScrolled);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '05_mobile_floating_header_scrolled.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 05_mobile_floating_header_scrolled.png');

  // Test 3: Mobile Drawer Menu Order
  await page.click('.v3-mobile-toggle');
  await new Promise(r => setTimeout(r, 500));

  const drawerItems = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.v3-drawer-item-title')).map(el => el.innerText.trim());
  });
  console.log('Mobile Drawer Items Order:', drawerItems);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '06_mobile_drawer_nav_order.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 06_mobile_drawer_nav_order.png');

  await browser.close();
  console.log('All floating header & nav order checks complete!');
}

run().catch(err => {
  console.error('Test run failed:', err);
  process.exit(1);
});

