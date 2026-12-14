import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = path.resolve('localhost_screenshots/v3_editorial_qa');
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function runEditorialQA() {
  console.log('Starting V3 Editorial QA Harness with Chrome...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', err => consoleErrors.push(err.message));

  // Clear local storage for clean unauthenticated test
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.removeItem('ayur_auth_token');
    localStorage.removeItem('ayur_local_learner');
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  // 1. Homepage — Desktop Light
  await page.setViewport({ width: 1440, height: 900 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_homepage_desktop_light.png'), fullPage: false });
  console.log('✓ Captured 01_homepage_desktop_light.png');

  // 2. Interactive Product Stage: Switch to Samhita Commentary Tab
  const samhitaTabBtn = await page.$('button[role="tab"]:nth-child(2)');
  if (samhitaTabBtn) {
    await samhitaTabBtn.click();
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01b_hero_stage_samhita_tab.png'), fullPage: false });
    console.log('✓ Captured 01b_hero_stage_samhita_tab.png');
  }

  // Interactive Product Stage: Switch to AIAPGET Drill Tab and select answer
  const quizTabBtn = await page.$('button[role="tab"]:nth-child(3)');
  if (quizTabBtn) {
    await quizTabBtn.click();
    await new Promise(r => setTimeout(r, 600));
    // Click option C
    const optC = await page.$('.v3-quiz-option:nth-child(3)');
    if (optC) await optC.click();
    await new Promise(r => setTimeout(r, 500));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01c_hero_stage_quiz_answered.png'), fullPage: false });
    console.log('✓ Captured 01c_hero_stage_quiz_answered.png');
  }

  // 3. Homepage — Desktop Dark
  const themeToggle = await page.$('.v3-theme-btn');
  if (themeToggle) {
    await themeToggle.click();
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_homepage_desktop_dark.png'), fullPage: false });
    console.log('✓ Captured 02_homepage_desktop_dark.png');
  }

  // 4. Pricing Interface Desktop
  const pricingEl = await page.$('#pricing');
  if (pricingEl) {
    await pricingEl.scrollIntoView();
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_pricing_interface_desktop.png'), fullPage: false });
    console.log('✓ Captured 07_pricing_interface_desktop.png');

    // 5. Membership-selection state: Click 'Choose Membership' on featured 12M plan
    const choosePlanBtns = await page.$$('.v3-pricing-card button');
    if (choosePlanBtns.length >= 4) {
      await choosePlanBtns[3].click();
      await new Promise(r => setTimeout(r, 600));
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '11_membership_selection_modal.png'), fullPage: false });
      console.log('✓ Captured 11_membership_selection_modal.png');

      // Close modal
      const closeBtn = await page.$('.v3-modal-close');
      if (closeBtn) await closeBtn.click();
      await new Promise(r => setTimeout(r, 400));
    }
  }

  // Switch back to light theme for mobile light test
  if (themeToggle) {
    await themeToggle.click();
    await new Promise(r => setTimeout(r, 500));
  }

  // 6. Homepage — Mobile Light (390x844)
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_homepage_mobile_light.png'), fullPage: false });
  console.log('✓ Captured 03_homepage_mobile_light.png');

  // 7. Mobile Navigation Open State
  const mobileMenuToggle = await page.$('.v3-mobile-toggle');
  if (mobileMenuToggle) {
    await mobileMenuToggle.click();
    await new Promise(r => setTimeout(r, 500));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_mobile_nav_drawer_open.png'), fullPage: false });
    console.log('✓ Captured 08_mobile_nav_drawer_open.png');

    // Close drawer
    const closeDrawerBtn = await page.$('.v3-mobile-drawer .v3-theme-btn');
    if (closeDrawerBtn) await closeDrawerBtn.click();
    await new Promise(r => setTimeout(r, 400));
  }

  // 8. Homepage — Mobile Dark (390x844)
  const mobileThemeBtn = await page.$('.v3-theme-btn');
  if (mobileThemeBtn) {
    await mobileThemeBtn.click();
    await new Promise(r => setTimeout(r, 500));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_homepage_mobile_dark.png'), fullPage: false });
    console.log('✓ Captured 04_homepage_mobile_dark.png');
  }

  // 9. iPad Portrait (820x1180)
  await page.setViewport({ width: 820, height: 1180, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_ipad_portrait_light.png'), fullPage: false });
  console.log('✓ Captured 05_ipad_portrait_light.png');

  // 10. iPad Landscape Dark (1024x768)
  await page.setViewport({ width: 1024, height: 768 });
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_ipad_landscape_dark.png'), fullPage: false });
  console.log('✓ Captured 06_ipad_landscape_dark.png');

  // 11. Login Screen Light (1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '09_login_screen_light.png'), fullPage: false });
  console.log('✓ Captured 09_login_screen_light.png');

  // 12. Registration Screen Light (1440x900)
  await page.goto('http://127.0.0.1:5173/#/register', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '10_registration_screen_light.png'), fullPage: false });
  console.log('✓ Captured 10_registration_screen_light.png');

  // 13. Classroom Gated Access (Anonymous visiting /#/app)
  await page.goto('http://127.0.0.1:5173/#/app', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '13_protected_classroom_gate.png'), fullPage: false });
  console.log('✓ Captured 13_protected_classroom_gate.png');

  // 14. Authenticated Student Classroom
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 500));
  const demoScholarBtn = await page.$('.v3-btn-secondary');
  if (demoScholarBtn) {
    await demoScholarBtn.click();
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '14_authenticated_student_classroom.png'), fullPage: false });
    console.log('✓ Captured 14_authenticated_student_classroom.png');
  }

  console.log('====================================');
  console.log('Editorial QA Complete. Console Errors:', consoleErrors.length);
  if (consoleErrors.length > 0) {
    console.log('Console Errors:', consoleErrors);
  }
  console.log('====================================');

  await browser.close();
}

runEditorialQA().catch(err => {
  console.error('Fatal QA error:', err);
  process.exit(1);
});

