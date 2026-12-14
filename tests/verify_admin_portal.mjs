import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173/#';

const outDir = 'reference/original-admin/local_verification';
fs.mkdirSync(outDir, { recursive: true });

async function verifyAdmin() {
  console.log('--- STARTING ADMIN PORTAL AUTOMATION & VERIFICATION ---');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  // Test 1: Admin Dashboard (/#/admin)
  console.log('\nTesting 1: Admin Dashboard (/#/admin)...');
  await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  const dashMetrics = await page.evaluate(() => {
    const sidebar = document.querySelector('.main-sidebar');
    const header = document.querySelector('.main-header');
    const contentWrapper = document.querySelector('.content-wrapper');
    const courseCards = Array.from(document.querySelectorAll('.course-count'));
    const banner = document.querySelector('.box.bg-primary-light');

    const sBox = sidebar ? sidebar.getBoundingClientRect() : null;
    const hBox = header ? header.getBoundingClientRect() : null;
    const cBox = contentWrapper ? contentWrapper.getBoundingClientRect() : null;

    return {
      sidebar: sBox ? { width: sBox.width, right: sBox.right } : null,
      header: hBox ? { height: hBox.height, bg: window.getComputedStyle(header).backgroundColor } : null,
      contentWrapper: cBox ? { left: cBox.left, marginLeft: window.getComputedStyle(contentWrapper).marginLeft } : null,
      courseCountCards: courseCards.length,
      sampleCardText: courseCards[0] ? courseCards[0].innerText.replace(/\n/g, ' ') : null,
      hasBanner: !!banner
    };
  });
  console.log('Dashboard metrics:', JSON.stringify(dashMetrics, null, 2));
  await page.screenshot({ path: path.join(outDir, '1_admin_dashboard_desktop.png'), fullPage: true });

  // Test 2: View Courses Table (/#/admin/view-course)
  console.log('\nTesting 2: Course Management Table (/#/admin/view-course)...');
  await page.goto(`${BASE_URL}/admin/view-course`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  const coursesMetrics = await page.evaluate(() => {
    const rows = document.querySelectorAll('tbody tr');
    const heading = document.querySelector('h3');
    const cBox = document.querySelector('.content-wrapper')?.getBoundingClientRect();
    return {
      rowCount: rows.length,
      heading: heading?.innerText,
      contentLeft: cBox ? cBox.left : null
    };
  });
  console.log('Courses metrics:', JSON.stringify(coursesMetrics, null, 2));
  await page.screenshot({ path: path.join(outDir, '2_admin_view_course.png'), fullPage: true });

  // Test 3: Add Course Form (/#/admin/add-course)
  console.log('\nTesting 3: Add Course Form (/#/admin/add-course)...');
  await page.goto(`${BASE_URL}/admin/add-course`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(outDir, '3_admin_add_course.png'), fullPage: true });

  // Test 4: Question Bank (/#/admin/question-bank)
  console.log('\nTesting 4: Question Bank & Importer (/#/admin/question-bank)...');
  await page.goto(`${BASE_URL}/admin/question-bank`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  const qBankMetrics = await page.evaluate(() => {
    const rows = document.querySelectorAll('tbody tr');
    const title = document.querySelector('h3')?.innerText;
    return {
      questionRows: rows.length,
      title
    };
  });
  console.log('Question Bank metrics:', JSON.stringify(qBankMetrics, null, 2));
  await page.screenshot({ path: path.join(outDir, '4_admin_question_bank.png'), fullPage: true });

  // Test 5: Registered Students Roster (/#/admin/registered-student)
  console.log('\nTesting 5: Registered Students Roster (/#/admin/registered-student)...');
  await page.goto(`${BASE_URL}/admin/registered-student`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(outDir, '5_admin_registered_students.png'), fullPage: true });

  // Test 6: Curriculum Course Map (/#/admin/reports)
  console.log('\nTesting 6: Curriculum Course Map (/#/admin/reports)...');
  await page.goto(`${BASE_URL}/admin/reports`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(outDir, '6_admin_course_map.png'), fullPage: true });

  // Test 7: Multi-viewport Responsiveness
  console.log('\nTesting 7: Multi-viewport Responsiveness...');
  const viewports = [
    { width: 1920, height: 1080, name: '1920x1080_desktop_fhd' },
    { width: 1024, height: 768, name: '1024x768_tablet_landscape' },
    { width: 768, height: 1024, name: '768x1024_tablet_portrait' },
    { width: 390, height: 844, name: '390x844_mobile_iphone12' }
  ];

  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 800));

    const vpMetrics = await page.evaluate(() => {
      return {
        hasHorizontalScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        bodyWidth: document.body.clientWidth,
        wrapperWidth: document.querySelector('.content-wrapper')?.clientWidth
      };
    });
    console.log(`Viewport ${vp.name}:`, JSON.stringify(vpMetrics));
    await page.screenshot({ path: path.join(outDir, `viewport_${vp.name}.png`), fullPage: false });
  }

  await browser.close();
  console.log('\nALL ADMIN VERIFICATION TESTS COMPLETED SUCCESSFULLY.');
  console.log('Console errors detected:', consoleErrors.length);
}

verifyAdmin().catch(console.error);

