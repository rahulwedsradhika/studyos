import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve('localhost_screenshots/milestone_review');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

function parseRgb(colorStr) {
  const match = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return { r: 255, g: 255, b: 255 };
  return { r: parseInt(match[1], 10), g: parseInt(match[2], 10), b: parseInt(match[3], 10) };
}

function isDarkColor(colorStr) {
  const { r, g, b } = parseRgb(colorStr);
  return r < 60 && g < 60 && b < 60;
}

async function runMilestoneVerification() {
  console.log('🏛️  Starting Pratyaksh 2.0 Critical Milestone Geometry & Visual Review Suite...\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  let testsPassed = 0;
  let testsFailed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      testsPassed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      testsFailed++;
    }
  }

  try {
    // -------------------------------------------------------------
    // 1. DESKTOP LIGHT & GEOMETRY VERIFICATION (1440 x 900)
    // -------------------------------------------------------------
    console.log('--- 1. Testing Desktop Layout Geometry (1440x900) ---');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForSelector('.app-shell-header', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 1200));

    // Ensure light theme initially
    const initTheme = await page.evaluate(() => {
      const current = document.documentElement.getAttribute('data-theme');
      return current;
    });
    if (initTheme === 'dark') {
      await page.click('.app-shell-header button[aria-label*="theme" i]');
      await new Promise(r => setTimeout(r, 400));
    }

    // Verify Header exists exactly once
    const headerCount = await page.$$eval('.app-shell-header', els => els.length);
    assert(headerCount === 1, 'Header appears exactly once');

    // Verify Brand Logo in header appears once (no duplicate branding)
    const headerBrandImgs = await page.$$eval('.app-shell-brand img', els => els.length);
    assert(headerBrandImgs === 1, 'Exactly one brand logo image rendered in the header branding link');

    // Verify No giant red power button in header
    const redPowerBtns = await page.$$eval('.app-shell-header .btn-danger, .app-shell-header [style*="dc3545"]', els => els.length);
    assert(redPowerBtns === 0, 'No large red power button in primary header');

    // Measure expanded sidebar and content bounding boxes
    const geometry = await page.evaluate(() => {
      const sidebar = document.querySelector('.app-shell-sidebar');
      const content = document.querySelector('.app-shell-main');
      const header = document.querySelector('.app-shell-header');
      const sRect = sidebar ? sidebar.getBoundingClientRect() : null;
      const cRect = content ? content.getBoundingClientRect() : null;
      const hRect = header ? header.getBoundingClientRect() : null;
      return {
        sidebar: sRect ? { width: sRect.width, right: sRect.right } : null,
        content: cRect ? { left: cRect.left, width: cRect.width } : null,
        header: hRect ? { height: hRect.height } : null
      };
    });

    assert(geometry.sidebar && geometry.sidebar.width >= 230 && geometry.sidebar.width <= 250, `Expanded desktop sidebar width is ~240px (actual: ${geometry.sidebar?.width}px)`);
    assert(geometry.content && geometry.content.left >= geometry.sidebar.right - 1, `Main content begins outside the expanded sidebar (sidebar right: ${geometry.sidebar?.right}px, content left: ${geometry.content?.left}px - NO OVERLAP)`);

    // Verify Collapsing Sidebar
    console.log('\n--- 2. Testing Sidebar Collapse Behavior ---');
    await page.click('button[aria-label*="sidebar" i]');
    await new Promise(r => setTimeout(r, 400));

    const collapsedGeometry = await page.evaluate(() => {
      const sidebar = document.querySelector('.app-shell-sidebar');
      const content = document.querySelector('.app-shell-main');
      const sRect = sidebar ? sidebar.getBoundingClientRect() : null;
      const cRect = content ? content.getBoundingClientRect() : null;
      return {
        sidebar: sRect ? { width: sRect.width, right: sRect.right } : null,
        content: cRect ? { left: cRect.left } : null
      };
    });

    assert(collapsedGeometry.sidebar && collapsedGeometry.sidebar.width >= 65 && collapsedGeometry.sidebar.width <= 80, `Collapsed sidebar width reduces to ~72px (actual: ${collapsedGeometry.sidebar?.width}px)`);
    assert(collapsedGeometry.content && collapsedGeometry.content.left >= collapsedGeometry.sidebar.right - 1, `Main content correctly repositions beside collapsed sidebar (sidebar right: ${collapsedGeometry.sidebar?.right}px, content left: ${collapsedGeometry.content?.left}px - NO OVERLAP)`);

    // Expand it back
    await page.click('button[aria-label*="sidebar" i]');
    await new Promise(r => setTimeout(r, 400));

    // Verify Editorial Homepage Components
    console.log('\n--- 3. Verifying Homepage Educational Modules ---');
    const pageText = await page.$eval('body', el => el.innerText);
    assert(pageText.includes('Welcome back'), 'Clean welcome area present (no oversized slogan)');
    assert(pageText.includes('Ready to continue your learning?'), 'Secondary reassuring study prompt present');
    assert(pageText.includes('Continue Learning') && pageText.includes('Resume Lecture'), 'Continue Learning card with Resume Lecture button present');
    assert(pageText.includes('Topic-wise Samhita Practice'), 'Self-paced practice discovery card present');
    assert(pageText.includes('My Academic Courses'), 'Academic courses section present');
    assert(pageText.includes('Test Series & Mock Exams'), 'Test Series section present');

    // Capture Milestone Screenshot 1: Desktop Light
    const screenshot1 = path.join(outDir, '01_desktop_light_1440x900.png');
    await page.screenshot({ path: screenshot1, fullPage: false });
    console.log(`  📸 Saved Milestone Screenshot 1: ${screenshot1}`);

    // -------------------------------------------------------------
    // 4. THEME SYSTEM & DARK MODE VERIFICATION
    // -------------------------------------------------------------
    console.log('\n--- 4. Testing Theme Switcher & Dark Mode Surfaces ---');
    await page.click('.app-shell-header button[aria-label*="theme" i]');
    await new Promise(r => setTimeout(r, 600));

    const currentTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    assert(currentTheme === 'dark', `Theme switched to dark (data-theme="${currentTheme}")`);

    // Verify Dark Mode Computed Backgrounds
    const darkStyles = await page.evaluate(() => {
      const header = document.querySelector('.app-shell-header');
      const sidebar = document.querySelector('.app-shell-sidebar');
      const main = document.querySelector('.app-shell-main');
      const card = document.querySelector('.editorial-card');
      return {
        headerBg: header ? window.getComputedStyle(header).backgroundColor : '',
        sidebarBg: sidebar ? window.getComputedStyle(sidebar).backgroundColor : '',
        mainBg: main ? window.getComputedStyle(main).backgroundColor : '',
        cardBg: card ? window.getComputedStyle(card).backgroundColor : ''
      };
    });

    assert(isDarkColor(darkStyles.headerBg), `Header background is dark in dark mode (${darkStyles.headerBg})`);
    assert(isDarkColor(darkStyles.sidebarBg), `Sidebar background is dark in dark mode (${darkStyles.sidebarBg})`);
    assert(isDarkColor(darkStyles.mainBg), `Main background is dark in dark mode (${darkStyles.mainBg})`);
    assert(isDarkColor(darkStyles.cardBg), `Cards background is dark in dark mode (${darkStyles.cardBg})`);

    // Capture Milestone Screenshot 2: Desktop Dark
    const screenshot2 = path.join(outDir, '02_desktop_dark_1440x900.png');
    await page.screenshot({ path: screenshot2, fullPage: false });
    console.log(`  📸 Saved Milestone Screenshot 2: ${screenshot2}`);

    // -------------------------------------------------------------
    // 5. IPAD / TABLET PORTRAIT (820 x 1180)
    // -------------------------------------------------------------
    console.log('\n--- 5. Testing iPad / Tablet Portrait (820x1180) ---');
    await page.setViewport({ width: 820, height: 1180 });
    await new Promise(r => setTimeout(r, 400));

    // Switch back to light for iPad Light screenshot
    await page.click('.app-shell-header button[aria-label*="theme" i]');
    await new Promise(r => setTimeout(r, 400));

    const ipadGeometry = await page.evaluate(() => {
      const sidebar = document.querySelector('.app-shell-sidebar');
      const content = document.querySelector('.app-shell-main');
      const sRect = sidebar ? sidebar.getBoundingClientRect() : null;
      const cRect = content ? content.getBoundingClientRect() : null;
      return {
        sidebarWidth: sRect ? sRect.width : 0,
        contentLeft: cRect ? cRect.left : 0,
        sidebarRight: sRect ? sRect.right : 0
      };
    });

    assert(ipadGeometry.sidebarWidth >= 65 && ipadGeometry.sidebarWidth <= 80, `Tablet automatically reduces sidebar to 72px rail (actual: ${ipadGeometry.sidebarWidth}px)`);
    assert(ipadGeometry.contentLeft >= ipadGeometry.sidebarRight - 1, `Tablet main content begins outside the 72px sidebar (sidebar right: ${ipadGeometry.sidebarRight}px, content left: ${ipadGeometry.contentLeft}px - NO OVERLAP)`);

    // Capture Milestone Screenshot 3: iPad Light
    const screenshot3 = path.join(outDir, '03_ipad_light_820x1180.png');
    await page.screenshot({ path: screenshot3, fullPage: false });
    console.log(`  📸 Saved Milestone Screenshot 3: ${screenshot3}`);

    // Switch to dark for iPad Dark
    await page.click('.app-shell-header button[aria-label*="theme" i]');
    await new Promise(r => setTimeout(r, 400));

    const screenshot4 = path.join(outDir, '04_ipad_dark_820x1180.png');
    await page.screenshot({ path: screenshot4, fullPage: false });
    console.log(`  📸 Saved Milestone Screenshot 4: ${screenshot4}`);

    // -------------------------------------------------------------
    // 6. MOBILE SMARTPHONE (390 x 844)
    // -------------------------------------------------------------
    console.log('\n--- 6. Testing Mobile Smartphone (390x844) ---');
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await new Promise(r => setTimeout(r, 400));

    // Switch back to light for mobile light
    await page.click('.app-shell-header button[aria-label*="theme" i]');
    await new Promise(r => setTimeout(r, 400));

    // Verify sidebar hidden on mobile
    const mobileSidebarVisible = await page.evaluate(() => {
      const sidebar = document.querySelector('.app-shell-sidebar');
      if (!sidebar) return false;
      const style = window.getComputedStyle(sidebar);
      return style.display !== 'none';
    });
    assert(!mobileSidebarVisible, 'Desktop sidebar is hidden on mobile screens');

    // Verify 5 items in bottom nav
    const bottomNavItems = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.app-shell-bottom-nav .bottom-nav-btn')).map(el => el.innerText.trim());
    });
    assert(bottomNavItems.length === 5, `Mobile bottom navigation has exactly 5 items (actual: ${bottomNavItems.length})`);
    assert(bottomNavItems.includes('Home') && bottomNavItems.includes('Learn') && bottomNavItems.includes('Practice') && bottomNavItems.includes('Tests') && bottomNavItems.includes('More'), `Bottom navigation destinations match PRD: ${bottomNavItems.join(', ')}`);

    // Capture Milestone Screenshot 5: Mobile Light
    const screenshot5 = path.join(outDir, '05_mobile_light_390x844.png');
    await page.screenshot({ path: screenshot5, fullPage: false });
    console.log(`  📸 Saved Milestone Screenshot 5: ${screenshot5}`);

    // Switch to dark for Mobile Dark
    await page.click('.app-shell-header button[aria-label*="theme" i]');
    await new Promise(r => setTimeout(r, 400));

    const screenshot6 = path.join(outDir, '06_mobile_dark_390x844.png');
    await page.screenshot({ path: screenshot6, fullPage: false });
    console.log(`  📸 Saved Milestone Screenshot 6: ${screenshot6}`);

    // -------------------------------------------------------------
    // 7. CANONICAL NAVIGATION DESTINATIONS (NO DEAD ENDS)
    // -------------------------------------------------------------
    console.log('\n--- 7. Verifying Primary Student Navigation Destinations ---');
    await page.setViewport({ width: 1440, height: 900 });

    const routesToTest = [
      { url: 'http://127.0.0.1:5173/#/courses', expected: 'Courses' },
      { url: 'http://127.0.0.1:5173/#/practice', expected: 'Practice Hub' },
      { url: 'http://127.0.0.1:5173/#/tests', expected: 'Test Series' },
      { url: 'http://127.0.0.1:5173/#/bookmarks', expected: 'Saved Questions' },
      { url: 'http://127.0.0.1:5173/#/more', expected: 'Settings' }
    ];

    for (const route of routesToTest) {
      await page.goto(route.url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await new Promise(r => setTimeout(r, 600));
      const bodyText = await page.$eval('body', el => el.innerText);
      assert(bodyText.includes(route.expected), `Route ${route.url} renders genuine destination (${route.expected})`);
    }

    console.log(`\n======================================================`);
    console.log(`Verification Complete: ${testsPassed} passed, ${testsFailed} failed`);
    console.log(`======================================================\n`);

  } catch (err) {
    console.error('Test execution error:', err);
    testsFailed++;
  } finally {
    await browser.close();
  }

  process.exit(testsFailed > 0 ? 1 : 0);
}

runMilestoneVerification();
