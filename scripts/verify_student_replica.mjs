import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'reference/original-student-dashboard';
fs.mkdirSync(outDir, { recursive: true });

async function verify() {
  console.log('Launching browser to test localhost student replica...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // 1. Visit Homepage
  console.log('Step 1: Visiting Homepage http://localhost:3001/#/ ...');
  await page.goto('http://localhost:3001/#/', { waitUntil: 'networkidle2', timeout: 15000 });
  await new Promise(r => setTimeout(r, 1000));
  const homeTitle = await page.title();
  console.log('Homepage Title:', homeTitle);

  // 2. Click Login button
  console.log('Step 2: Clicking Login button on header...');
  const loginBtn = await page.$('.header-login');
  if (!loginBtn) throw new Error('Login button (.header-login) not found in header');
  await loginBtn.click();
  await new Promise(r => setTimeout(r, 1500));

  const currentUrl = page.url();
  console.log('URL after clicking Login:', currentUrl);
  if (!currentUrl.includes('#/student')) {
    throw new Error(`Expected URL to contain #/student, but got: ${currentUrl}`);
  }

  // 3. Inspect Student Dashboard Elements
  console.log('Step 3: Inspecting Student Dashboard DOM & components...');
  await page.waitForSelector('.main-header');
  await page.waitForSelector('.main-sidebar');
  await page.waitForSelector('.box.bg-primary-light');
  await page.waitForSelector('.dashboardCard');

  const greeting = await page.$eval('.box.bg-primary-light h2', el => el.innerText);
  console.log('Student Greeting:', greeting);

  const categoryCardsCount = await page.$$eval('.dashboardCard', els => els.length);
  console.log('Category Cards rendered:', categoryCardsCount);
  if (categoryCardsCount < 4) throw new Error(`Expected at least 4 category cards, got: ${categoryCardsCount}`);

  // 4. Capture Replicated Student Dashboard Screenshots
  const desktopDashPath = path.join(outDir, 'replicated_student_dashboard_desktop.png');
  await page.screenshot({ path: desktopDashPath, fullPage: false });
  console.log(`Saved desktop screenshot to ${desktopDashPath}`);

  // Mobile screenshot
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await new Promise(r => setTimeout(r, 500));
  const mobileDashPath = path.join(outDir, 'replicated_student_dashboard_mobile.png');
  await page.screenshot({ path: mobileDashPath, fullPage: false });
  console.log(`Saved mobile screenshot to ${mobileDashPath}`);

  // 5. Navigate through Student Sidebar: My Courses
  await page.setViewport({ width: 1440, height: 900, isMobile: false });
  console.log('Step 5: Testing navigation to My Courses...');
  await page.goto('http://localhost:3001/#/student/courses', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  const coursesCount = await page.$$eval('.ayur-card', els => els.length);
  console.log(`Rendered ${coursesCount} courses in student courses view`);

  // 6. Navigate to My Tests
  console.log('Step 6: Testing navigation to My Tests...');
  await page.goto('http://localhost:3001/#/student/student-tests', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  const testSeriesHeader = await page.$eval('h2', el => el.innerText);
  console.log('Test Series Header:', testSeriesHeader);

  // 7. Test Video Classroom Player
  console.log('Step 7: Testing Video Classroom Player with Bunny Stream...');
  await page.goto('http://localhost:3001/#/student/chapter-details/chap_sutra', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  const videoPlayer = await page.$('iframe[src*="mediadelivery.net"], video');
  if (!videoPlayer) throw new Error('Video player element missing');
  console.log('Video player operational ✓');

  // 8. Test 120-Question Exam Engine
  console.log('Step 8: Testing 120-Question Exam Engine...');
  await page.goto('http://localhost:3001/#/student/exam-mode/mock_test_1', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  const timer = await page.$eval('.exam-countdown-timer', el => el.innerText);
  console.log('Exam Timer:', timer);

  await browser.close();
  console.log('\n--- ALL STUDENT REPLICA TESTS PASSED CLEANLY! ---');
}

verify().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});

