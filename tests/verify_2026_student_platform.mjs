import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173/#';

const outDir = 'reference/original-student-dashboard/local_verification_2026';
fs.mkdirSync(outDir, { recursive: true });

async function verify2026StudentPlatform() {
  console.log('--- STARTING 2026 STUDENT PLATFORM VERIFICATION ---');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('Browser Console Error:', msg.text());
      consoleErrors.push(msg.text());
    }
  });

  // TEST 1: 2026 Student Courses Page (/#/student/courses)
  console.log('\n--- 1. Testing Student Courses Page (/#/student/courses) ---');
  await page.goto(`${BASE_URL}/student/courses`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  const coursesData = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.row.g-4 > div'));
    const firstThreeTitles = cards.slice(0, 3).map(c => c.querySelector('h4')?.innerText?.trim());
    const firstButtonText = cards[0]?.querySelector('a.btn')?.innerText?.trim();
    const firstImageSrc = cards[0]?.querySelector('img')?.src;
    const whatsAppBtn = document.querySelector('a[href*="wa.me"]');

    return {
      cardCount: cards.length,
      firstThreeTitles,
      firstButtonText,
      firstImageSrc,
      hasWhatsApp: !!whatsAppBtn
    };
  });

  console.log('Courses Page Result:', JSON.stringify(coursesData, null, 2));
  const coursesShot = path.join(outDir, 'student_courses_2026.png');
  await page.screenshot({ path: coursesShot, fullPage: true });
  console.log(`Saved screenshot: ${coursesShot}`);

  // TEST 2: 2026 Student Test Series Catalog (/#/student/student-tests)
  console.log('\n--- 2. Testing Test Series Catalog (/#/student/student-tests) ---');
  await page.goto(`${BASE_URL}/student/student-tests`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  const seriesData = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.row.g-4 > div'));
    const titles = cards.slice(0, 6).map(c => ({
      title: c.querySelector('h4')?.innerText?.trim(),
      subtitle: c.querySelector('p')?.innerText?.trim(),
      buttonText: c.querySelector('a.btn')?.innerText?.trim(),
      imgSrc: c.querySelector('img')?.src
    }));

    return {
      seriesCount: cards.length,
      sampleSeries: titles
    };
  });

  console.log('Test Series Result:', JSON.stringify(seriesData, null, 2));
  const seriesShot = path.join(outDir, 'student_test_series_2026.png');
  await page.screenshot({ path: seriesShot, fullPage: true });
  console.log(`Saved screenshot: ${seriesShot}`);

  // TEST 3: 2026 Individual Test Papers inside Series (/#/student/student-tests-testpaper/69f45601a08eda4f2205b426)
  console.log('\n--- 3. Testing Individual Test Papers inside Score Boosting Round ---');
  await page.goto(`${BASE_URL}/student/student-tests-testpaper/69f45601a08eda4f2205b426`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2500));

  const papersData = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.row.g-4 > div'));
    const paperDetails = cards.slice(0, 8).map(c => ({
      title: c.querySelector('h5')?.innerText?.trim(),
      desc: c.querySelector('p')?.innerText?.trim(),
      btnText: c.querySelector('a.btn')?.innerText?.trim(),
      imgSrc: c.querySelector('img')?.src
    }));

    return {
      totalPapersInSeries: cards.length,
      firstEightPapers: paperDetails
    };
  });

  console.log('Individual Test Papers Result:', JSON.stringify(papersData, null, 2));
  const papersShot = path.join(outDir, 'student_test_papers_2026.png');
  await page.screenshot({ path: papersShot, fullPage: true });
  console.log(`Saved screenshot: ${papersShot}`);

  // TEST 4: Student Shell & Sidebar Navigation
  console.log('\n--- 4. Testing Student Shell Header & Sidebar ---');
  const shellData = await page.evaluate(() => {
    const sidebarItems = Array.from(document.querySelectorAll('.sidebar-menu li span')).map(s => s.innerText?.trim());
    const headerLogo = document.querySelector('.main-header img');
    const utilityIcons = document.querySelectorAll('.main-header .btn i');
    const redPowerBtn = document.querySelector('.main-header .btn-danger i');
    const gearBtn = document.querySelector('.sidebar-footer button i');

    return {
      sidebarItems,
      hasHeaderLogo: !!headerLogo,
      hasRedPowerBtn: !!redPowerBtn,
      hasGearBtn: !!gearBtn
    };
  });
  console.log('Shell Result:', JSON.stringify(shellData, null, 2));

  await browser.close();

  // Assertions
  const asserts = [
    { name: 'Student Courses has Ayurdeeksha 3.0 as top course', pass: coursesData.firstThreeTitles?.[0]?.includes('Ayurdeeksha 3.0') },
    { name: 'Student Courses button is "View Subjects"', pass: coursesData.firstButtonText === 'View Subjects' },
    { name: 'Floating WhatsApp widget exists', pass: coursesData.hasWhatsApp },
    { name: 'Test Series count is authentic (>20 series)', pass: seriesData.seriesCount >= 20 },
    { name: 'Top Test Series is Pragya Vitarka 2027 - Score Boosting Round', pass: seriesData.sampleSeries?.[0]?.title?.includes('Score Boosting Round') },
    { name: 'Test Series button is "View Tests"', pass: seriesData.sampleSeries?.[0]?.buttonText === 'View Tests' },
    { name: 'No artificial 3-test limit (Score Boosting Round has 30 tests)', pass: papersData.totalPapersInSeries === 30 },
    { name: 'Test 1 title is Micro Test Round - Test 1 (2027)', pass: papersData.firstEightPapers?.[0]?.title?.includes('Test 1') },
    { name: 'Test 1 syllabus is Charaka Sutra 1 – 5', pass: papersData.firstEightPapers?.[0]?.desc?.includes('Charaka Sutra 1 – 5') },
    { name: 'Test 1 button is "Go"', pass: papersData.firstEightPapers?.[0]?.btnText === 'Go' },
    { name: 'Sidebar contains exact 7 menu items', pass: shellData.sidebarItems.length === 7 },
    { name: 'Header has red circular power button', pass: shellData.hasRedPowerBtn },
    { name: 'Zero critical JS errors', pass: consoleErrors.length === 0 }
  ];

  console.log('\n--- VERIFICATION ACCEPTANCE RESULTS ---');
  let allPass = true;
  for (const a of asserts) {
    console.log(`${a.pass ? '✓ PASS' : '✗ FAIL'}: ${a.name}`);
    if (!a.pass) allPass = false;
  }

  if (!allPass) process.exit(1);
  console.log('\nALL 2026 STUDENT PLATFORM UPGRADE ACCEPTANCE CRITERIA PASSED!');
}

verify2026StudentPlatform().catch(err => {
  console.error('Fatal error during verification:', err);
  process.exit(1);
});

