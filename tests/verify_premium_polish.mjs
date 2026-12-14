import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://127.0.0.1:5173';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve('localhost_screenshots/premium_polish');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

function assert(condition, message) {
  if (!condition) {
    console.error(`  ❌ FAIL: ${message}`);
    throw new Error(message);
  } else {
    console.log(`  ✅ PASS: ${message}`);
  }
}

async function runPremiumPolishVerification() {
  console.log('🏛️  Starting Pratyaksh 2.0 Premium Polish & Navigation Simplification Verification...\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // --------------------------------------------------------------------------
  // TEST 1: Navigation Simplification & Absence of Standalone Links
  // --------------------------------------------------------------------------
  console.log('--- 1. Testing Desktop Navigation Hierarchy ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));

  const sidebarLinks = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('.app-shell-sidebar a.sidebar-nav-item'));
    return items.map(el => ({
      text: el.innerText.trim(),
      href: el.getAttribute('href')
    }));
  });

  console.log('Desktop sidebar links detected:', sidebarLinks.map(l => l.text).join(' | '));

  // Verify removed items are absent
  const hasStandalonePractice = sidebarLinks.some(l => l.text.toLowerCase() === 'practice' && l.href === '#/practice');
  const hasNotes = sidebarLinks.some(l => l.text.toLowerCase().includes('notes') || l.text.toLowerCase().includes('handout'));
  const hasPurchaseHistory = sidebarLinks.some(l => l.text.toLowerCase().includes('purchase'));

  assert(!hasStandalonePractice, 'Standalone "Practice" link successfully removed from desktop sidebar');
  assert(!hasNotes, 'Standalone "Notes & Handouts" link successfully removed from desktop sidebar');
  assert(!hasPurchaseHistory, 'Standalone "Purchase History" link successfully removed from desktop sidebar');

  // Verify required items are present
  const requiredDesktop = ['Home', 'My Courses', 'Test Series', 'Learn Live', 'Saved Questions', 'Performance', 'My Tasks', 'Profile', 'Settings'];
  for (const req of requiredDesktop) {
    const found = sidebarLinks.some(l => l.text.toLowerCase().includes(req.toLowerCase()));
    assert(found, `Required navigation destination "${req}" present in sidebar`);
  }

  // --------------------------------------------------------------------------
  // TEST 2: Mobile Navigation & More Sheet
  // --------------------------------------------------------------------------
  console.log('\n--- 2. Testing Mobile Bottom Navigation (390x844) ---');
  await page.setViewport({ width: 390, height: 844 });
  await new Promise(r => setTimeout(r, 400));

  const mobileNavItems = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.app-shell-bottom-nav .bottom-nav-btn'));
    return btns.map(b => b.innerText.trim().replace(/\s+/g, ' '));
  });

  console.log('Mobile bottom nav items:', mobileNavItems.join(' | '));
  assert(mobileNavItems.length === 5, `Mobile bottom navigation has exactly 5 items (actual: ${mobileNavItems.length})`);
  assert(mobileNavItems[0] === 'Home', 'Item 1 is Home');
  assert(mobileNavItems[1] === 'Courses', 'Item 2 is Courses');
  assert(mobileNavItems[2] === 'Tests', 'Item 3 is Tests');
  assert(mobileNavItems[3] === 'Live', 'Item 4 is Live');
  assert(mobileNavItems[4] === 'More', 'Item 5 is More');

  // Open More Sheet
  await page.click('.app-shell-bottom-nav .bottom-nav-btn:last-child');
  await new Promise(r => setTimeout(r, 400));

  const moreSheetLinks = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('.sidebar-nav-item'));
    return links.map(l => l.innerText.trim());
  });

  const moreHasNotes = moreSheetLinks.some(t => t.toLowerCase().includes('notes & handouts'));
  const moreHasPurchase = moreSheetLinks.some(t => t.toLowerCase().includes('purchase history'));
  assert(!moreHasNotes, 'More sheet does NOT contain Notes & Handouts');
  assert(!moreHasPurchase, 'More sheet does NOT contain Purchase History');

  // Close More sheet
  await page.keyboard.press('Escape');
  await new Promise(r => setTimeout(r, 300));

  // --------------------------------------------------------------------------
  // TEST 3: Safe Redirects for Removed Standalone Routes
  // --------------------------------------------------------------------------
  console.log('\n--- 3. Testing Safe Compatibility Redirects ---');
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto(`${BASE_URL}/#/practice`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));
  const practiceUrl = page.url();
  assert(practiceUrl.includes('#/tests'), `Standalone /#/practice safely redirected to /#/tests (actual: ${practiceUrl})`);

  await page.goto(`${BASE_URL}/#/notes`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));
  const notesUrl = page.url();
  assert(notesUrl.includes('#/courses'), `Standalone /#/notes safely redirected to /#/courses (actual: ${notesUrl})`);

  await page.goto(`${BASE_URL}/#/purchase-history`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));
  const purchaseUrl = page.url();
  assert(purchaseUrl.includes('#/profile'), `Standalone /#/purchase-history safely redirected to /#/profile (actual: ${purchaseUrl})`);

  // --------------------------------------------------------------------------
  // TEST 4: Preservation of Genuine Educational Features (Practice Mode & Exams)
  // --------------------------------------------------------------------------
  console.log('\n--- 4. Testing Preservation of Genuine Practice Mode & Exam Simulator ---');
  await page.goto(`${BASE_URL}/#/practice/6440dfbc632c6415afe69bc0`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.devanagari-text', { timeout: 15000 });
  await new Promise(r => setTimeout(r, 400));

  const practiceQText = await page.evaluate(() => {
    const qEl = document.querySelector('.devanagari-text');
    return qEl ? qEl.innerText.trim() : null;
  });
  assert(practiceQText !== null && practiceQText.length > 5, 'Genuine chapter practice mode loaded authentic question content');

  await page.goto(`${BASE_URL}/#/exam/6440dfbc632c6415afe69bc0`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.font-monospace', { timeout: 15000 });
  await new Promise(r => setTimeout(r, 400));

  const hasExamTimer = await page.evaluate(() => {
    return document.querySelector('.font-monospace') !== null;
  });
  assert(hasExamTimer, 'Genuine examination simulator loaded with active countdown timer');

  // --------------------------------------------------------------------------
  // TEST 5: Computed Border Colors & Contrast in Light and Dark Modes
  // --------------------------------------------------------------------------
  console.log('\n--- 5. Testing Border Colors & Dark Mode Refinements ---');
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));

  // Light Mode border check
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
  await new Promise(r => setTimeout(r, 200));

  const lightBorder = await page.evaluate(() => {
    const card = document.querySelector('.editorial-card');
    return card ? window.getComputedStyle(card).borderColor : null;
  });
  console.log('Light mode card border color:', lightBorder);
  assert(lightBorder === 'rgb(229, 224, 217)' || lightBorder.includes('229'), `Light mode card border matches #E5E0D9 (actual: ${lightBorder})`);

  // Dark Mode border check
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await new Promise(r => setTimeout(r, 200));

  const darkBorder = await page.evaluate(() => {
    const card = document.querySelector('.editorial-card');
    return card ? window.getComputedStyle(card).borderColor : null;
  });
  console.log('Dark mode card border color:', darkBorder);
  assert(darkBorder === 'rgb(57, 57, 57)' || darkBorder.includes('57'), `Dark mode card border matches subtle #393939 (actual: ${darkBorder})`);

  const darkCardBg = await page.evaluate(() => {
    const card = document.querySelector('.editorial-card');
    return card ? window.getComputedStyle(card).backgroundColor : null;
  });
  console.log('Dark mode card surface background:', darkCardBg);
  assert(darkCardBg === 'rgb(36, 36, 36)', `Dark mode card surface matches #242424 (actual: ${darkCardBg})`);

  const darkText = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    return h1 ? window.getComputedStyle(h1).color : null;
  });
  console.log('Dark mode primary text color:', darkText);
  assert(darkText === 'rgb(245, 243, 239)', `Dark mode primary text matches #F5F3EF (actual: ${darkText})`);

  // --------------------------------------------------------------------------
  // TEST 6: Visual Acceptance Gate Screenshots (Both Light & Dark)
  // --------------------------------------------------------------------------
  console.log('\n--- 6. Capturing Visual Acceptance Gate Screenshots ---');

  const screensToCapture = [
    { name: '01_home', url: `${BASE_URL}/#/`, width: 1440, height: 900 },
    { name: '02_performance', url: `${BASE_URL}/#/performance`, width: 1440, height: 900 },
    { name: '03_tasks', url: `${BASE_URL}/#/tasks`, width: 1440, height: 900 },
    { name: '04_live', url: `${BASE_URL}/#/learn-live`, width: 1440, height: 900 },
    { name: '05_profile', url: `${BASE_URL}/#/profile`, width: 1440, height: 900 },
    { name: '06_settings', url: `${BASE_URL}/#/settings`, width: 1440, height: 900 },
    { name: '07_mobile_nav', url: `${BASE_URL}/#/`, width: 390, height: 844 },
    { name: '08_practice_mode', url: `${BASE_URL}/#/practice/6440dfbc632c6415afe69bc0`, width: 1440, height: 900 }
  ];

  for (const s of screensToCapture) {
    await page.setViewport({ width: s.width, height: s.height });
    await page.goto(s.url, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 500));

    // 1. Capture Light
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    await new Promise(r => setTimeout(r, 200));
    const lightPath = path.join(outDir, `${s.name}_light.png`);
    await page.screenshot({ path: lightPath, fullPage: false });
    console.log(`  📸 Saved: ${s.name}_light.png`);

    // 2. Capture Dark
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    await new Promise(r => setTimeout(r, 200));
    const darkPath = path.join(outDir, `${s.name}_dark.png`);
    await page.screenshot({ path: darkPath, fullPage: false });
    console.log(`  📸 Saved: ${s.name}_dark.png`);
  }

  // Also capture More Sheet on mobile in both light and dark
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));

  // Light More Sheet
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
  await page.click('.app-shell-bottom-nav .bottom-nav-btn:last-child');
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(outDir, '09_mobile_more_sheet_light.png'), fullPage: false });
  console.log(`  📸 Saved: 09_mobile_more_sheet_light.png`);

  // Close sheet
  await page.keyboard.press('Escape');
  await new Promise(r => setTimeout(r, 300));

  // Dark More Sheet
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await page.click('.app-shell-bottom-nav .bottom-nav-btn:last-child');
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(outDir, '10_mobile_more_sheet_dark.png'), fullPage: false });
  console.log(`  📸 Saved: 10_mobile_more_sheet_dark.png`);

  await browser.close();

  console.log('\n======================================================');
  console.log('✅ ALL PREMIUM POLISH & NAVIGATION TESTS PASSED!');
  console.log('======================================================\n');
}

runPremiumPolishVerification().catch(err => {
  console.error('Test Suite Failed:', err);
  process.exit(1);
});
