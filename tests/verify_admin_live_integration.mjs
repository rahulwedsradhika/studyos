import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve('localhost_screenshots/admin_verification');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function runAdminVerification() {
  console.log('🚀 Starting Comprehensive Live Production Admin Integration Verification...');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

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
    // 1. Verify Admin Dashboard (/#/admin)
    console.log('\n--- 1. Verifying Admin Dashboard (/#/admin) ---');
    await page.goto('http://127.0.0.1:5173/#/admin');
    await page.waitForSelector('.sidebar-menu', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    const bodyText = await page.$eval('body', el => el.innerText);
    assert(bodyText.includes('Welcome') && bodyText.includes('Admin'), 'Welcome Admin banner rendered');
    assert(bodyText.includes('Active Courses') || bodyText.includes('Courses'), 'Active Courses metric card rendered');
    assert(bodyText.includes('19') || bodyText.includes('Ayurdeeksha'), 'Live production course data populated');
    assert(bodyText.includes('Dashboard') && bodyText.includes('Registered Students'), 'Admin sidebar navigation rendered');

    await page.screenshot({ path: path.join(outDir, '01_admin_dashboard.png') });

    // 2. Verify View Courses (/#/admin/view-course)
    console.log('\n--- 2. Verifying View Courses (/#/admin/view-course) ---');
    await page.goto('http://127.0.0.1:5173/#/admin/view-course');
    await page.waitForSelector('table', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    const courseTableText = await page.$eval('table', el => el.innerText);
    assert(courseTableText.includes('Ayurdeeksha 3.0'), 'Ayurdeeksha 3.0 listed in live course catalog');
    assert(courseTableText.includes('AIAPGET') || courseTableText.includes('Ayurveda'), 'Category column populated');

    const courseRows = await page.$$eval('tbody tr', rows => rows.length);
    assert(courseRows >= 10, `Live courses loaded in table (${courseRows} rows)`);

    await page.screenshot({ path: path.join(outDir, '02_admin_view_course.png') });

    // 3. Verify Add Course Page (/#/admin/add-course)
    console.log('\n--- 3. Verifying Add Course Page (/#/admin/add-course) ---');
    await page.goto('http://127.0.0.1:5173/#/admin/add-course');
    await page.waitForSelector('.content-wrapper form', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 1500));

    const formText = await page.$eval('.content-wrapper form', el => el.innerText);
    assert(formText.includes('Course Name') || formText.includes('Title'), 'Course Name field present');
    assert(formText.includes('Category'), 'Category selector present');
    assert(formText.includes('Price'), 'Price field present');

    await page.screenshot({ path: path.join(outDir, '03_admin_add_course.png') });

    // 4. Verify Subjects Page (/#/admin/view-subject)
    console.log('\n--- 4. Verifying Subjects Page (/#/admin/view-subject) ---');
    await page.goto('http://127.0.0.1:5173/#/admin/view-subject');
    await page.waitForSelector('.content-wrapper select', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    const subPageText = await page.$eval('.content-wrapper', el => el.innerText);
    assert(subPageText.includes('Subject') || subPageText.includes('Samhita'), 'Subject management page rendered');

    await page.screenshot({ path: path.join(outDir, '04_admin_view_subject.png') });

    // 5. Verify Question Bank Page (/#/admin/view-question-bank)
    console.log('\n--- 5. Verifying Question Bank Page (/#/admin/view-question-bank) ---');
    await page.goto('http://127.0.0.1:5173/#/admin/view-question-bank');
    await page.waitForSelector('.content-wrapper table', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    const qBankText = await page.$eval('.content-wrapper table', el => el.innerText);
    assert(qBankText.includes('Question') || qBankText.includes('MCQ') || qBankText.includes('Coronavirus'), 'Question Bank table populated');

    await page.screenshot({ path: path.join(outDir, '05_admin_question_bank.png') });

    // 6. Verify Test Series Page (/#/admin/view-test-series)
    console.log('\n--- 6. Verifying Test Series Page (/#/admin/view-test-series) ---');
    await page.goto('http://127.0.0.1:5173/#/admin/view-test-series');
    await page.waitForSelector('body', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    const tsText = await page.$eval('body', el => el.innerText);
    assert(tsText.includes('Pragya Vitarka') || tsText.includes('Test Series'), 'Test series packages rendered');

    await page.screenshot({ path: path.join(outDir, '06_admin_test_series.png') });

    // 7. Verify Registered Students (/#/admin/registered-student)
    console.log('\n--- 7. Verifying Registered Students (/#/admin/registered-student) ---');
    await page.goto('http://127.0.0.1:5173/#/admin/registered-student');
    await page.waitForSelector('table', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    const studentTableText = await page.$eval('table', el => el.innerText);
    assert(studentTableText.includes('Student Name') || studentTableText.includes('Dr.'), 'Student scholars roster rendered');
    assert(studentTableText.includes('Assign') || studentTableText.includes('Courses'), 'Course assignment control present');

    await page.screenshot({ path: path.join(outDir, '07_admin_registered_students.png') });

    // 8. Verify Dry-Run Safety Gate on Live Mutation
    console.log('\n--- 8. Verifying Dry-Run Safety Gate on Live Mutation ---');
    const dryRunRes = await fetch('http://localhost:3001/api/admin/courses?dryRun=true', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Automated Safety Verification Course', price: 9999 })
    });
    const dryRunData = await dryRunRes.json();
    assert(dryRunData.status === true, 'Dry-run API returned status true');
    assert(dryRunData.dryRun === true, 'Dry-run safety gate confirmed (no remote record corrupted)');

  } catch (err) {
    console.error('Fatal error during admin verification:', err);
    testsFailed++;
  } finally {
    await browser.close();
  }

  console.log('\n======================================================');
  console.log(`🏁 ADMIN VERIFICATION: ${testsPassed} PASSED, ${testsFailed} FAILED`);
  console.log('======================================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runAdminVerification();
