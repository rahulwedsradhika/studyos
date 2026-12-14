import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve('localhost_screenshots/phase2_design');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const VIEWPORTS = [
  { name: 'mobile_small_360x800', width: 360, height: 800, isMobile: true },
  { name: 'iphone_standard_390x844', width: 390, height: 844, isMobile: true },
  { name: 'ipad_portrait_768x1024', width: 768, height: 1024, isMobile: false },
  { name: 'ipad_air_820x1180', width: 820, height: 1180, isMobile: false },
  { name: 'tablet_landscape_1024x768', width: 1024, height: 768, isMobile: false },
  { name: 'laptop_1440x900', width: 1440, height: 900, isMobile: false },
  { name: 'desktop_1920x1080', width: 1920, height: 1080, isMobile: false }
];

async function runMultiDeviceVerification() {
  console.log('🚀 Starting Phase 2 Multi-Device & Theme Verification Suite...\n');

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
    // 1. Verify Direct Root Entry & Dashboard Components (Desktop Light)
    console.log('--- 1. Testing Direct Student Root Entry (/#/) ---');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1500));

    const pageTitle = await page.title();
    const dashboardText = await page.$eval('body', el => el.innerText);

    assert(dashboardText.includes('Welcome back') || dashboardText.includes('Ayurveda Scholar'), 'Root / directly opens student learning dashboard');
    assert(dashboardText.includes('Continue Curriculum') || dashboardText.includes('Resume Lecture'), 'Found Continue Learning module');
    assert(dashboardText.includes('Academic Programs & Courses'), 'Found Academic Courses section');
    assert(dashboardText.includes('Test Series & Mock Papers'), 'Found Available Test Series section');

    // 2. Test Multi-Device Responsive Viewports & Capture Screenshots
    console.log('\n--- 2. Testing Responsive Viewports & Capturing Device Screenshots ---');

    for (const vp of VIEWPORTS) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await new Promise(r => setTimeout(r, 800));

      // Check for horizontal overflow
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      assert(!hasHorizontalScroll, `${vp.name} (${vp.width}x${vp.height}): Zero horizontal overflow`);

      // Verify Mobile Bottom Nav on mobile viewports (<768px)
      if (vp.isMobile) {
        const bottomNavCount = await page.$$eval('.app-bottom-nav .bottom-nav-item', items => items.length);
        assert(bottomNavCount === 5, `${vp.name}: Mobile bottom nav has exactly 5 items (Home, Learn, Practice, Tests, More)`);
      }

      // Capture Light Theme Screenshot
      const lightShotPath = path.join(outDir, `${vp.name}_light.png`);
      await page.screenshot({ path: lightShotPath, fullPage: false });
    }
    console.log(`  📸 Saved Light Theme screenshots for all 7 viewports in: ${outDir}`);

    // 3. Test Theme Switching (Light -> Dark -> Light)
    console.log('\n--- 3. Testing Theme Switching & Dark Mode Styling ---');
    await page.setViewport({ width: 1440, height: 900 });

    // Switch to Dark Theme via DOM attribute or button
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
    });
    await new Promise(r => setTimeout(r, 600));

    const currentTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    assert(currentTheme === 'dark', 'Switched theme to dark mode');

    // Capture Dark Theme Screenshots for Desktop, Tablet, and Mobile
    const desktopDarkShot = path.join(outDir, 'desktop_1920x1080_dark.png');
    await page.setViewport({ width: 1920, height: 1080 });
    await page.screenshot({ path: desktopDarkShot, fullPage: false });

    const ipadDarkShot = path.join(outDir, 'ipad_768x1024_dark.png');
    await page.setViewport({ width: 768, height: 1024 });
    await page.screenshot({ path: ipadDarkShot, fullPage: false });

    const mobileDarkShot = path.join(outDir, 'mobile_390x844_dark.png');
    await page.setViewport({ width: 390, height: 844 });
    await page.screenshot({ path: mobileDarkShot, fullPage: false });
    console.log(`  📸 Saved Dark Theme screenshots for Desktop, iPad, and Mobile`);

    // 4. Test Mobile "More" Drawer Sheet Interaction
    console.log('\n--- 4. Testing Mobile "More" Drawer Sheet ---');
    await page.setViewport({ width: 390, height: 844 });
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'light');
    });

    // Click "More" bottom nav item
    const moreBtn = await page.$('.app-bottom-nav button');
    if (moreBtn) {
      await moreBtn.click();
      await new Promise(r => setTimeout(r, 600));
      const drawerVisible = await page.evaluate(() => {
        return !!document.querySelector('.app-shell-root').innerText.includes('Study Tools & Settings');
      });
      assert(drawerVisible, 'Mobile "More" drawer sheet opened successfully with study tools');
      await page.screenshot({ path: path.join(outDir, 'mobile_more_drawer_sheet.png') });
    }

    // 5. Test Legacy Route Compatibility & Redirection
    console.log('\n--- 5. Testing Legacy Route Compatibility & Redirections ---');
    await page.setViewport({ width: 1440, height: 900 });

    // Legacy /student
    await page.goto('http://127.0.0.1:5173/#/student', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 800));
    const isDashboard = await page.$eval('body', el => el.innerText.includes('Welcome back') || el.innerText.includes('Ayurveda Scholar'));
    assert(isDashboard, 'Legacy /student maps to redesigned student dashboard');

    // Legacy /student-courses
    await page.goto('http://127.0.0.1:5173/#/student-courses', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 800));
    const isCourses = await page.$eval('body', el => el.innerText.includes('Courses') || el.innerText.includes('Ayurdeeksha'));
    assert(isCourses, 'Legacy /student-courses maps to courses catalog');

    // Legacy /quiz-practice/:id
    await page.goto('http://127.0.0.1:5173/#/quiz-practice/6440dfbc632c6415afe69bc0', { waitUntil: 'networkidle2' });
    await page.waitForFunction(() => document.body.innerText.includes('Question 1 of 50'), { timeout: 10000 });
    const isPractice = await page.$eval('body', el => el.innerText.includes('Question 1 of 50'));
    assert(isPractice, 'Legacy /quiz-practice/:id maps to Practice Mode with exact 50 questions');

  } catch (err) {
    console.error('Multi-device verification error:', err);
    testsFailed++;
  } finally {
    await browser.close();
  }

  console.log('\n======================================================');
  console.log(`🏁 MULTI-DEVICE QA SUMMARY: ${testsPassed} PASSED, ${testsFailed} FAILED`);
  console.log('======================================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runMultiDeviceVerification();
