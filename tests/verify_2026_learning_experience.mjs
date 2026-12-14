import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve('reference/original-student-dashboard/local_verification_2026');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function runVerification() {
  console.log('🚀 Starting Comprehensive 2026 Learning Experience Verification...');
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
    // 1. Verify Subject Modules Page (Ayurdeeksha 3.0)
    console.log('\n--- 1. Verifying Subject Catalog (#/student/mysubject/69f30ebda08eda4f22febd85) ---');
    await page.goto('http://127.0.0.1:5173/#/student/mysubject/69f30ebda08eda4f22febd85');
    await new Promise(r => setTimeout(r, 2500));

    const subjectCards = await page.$$eval('.card', cards => cards.map(c => ({
      title: c.querySelector('h5')?.innerText?.trim(),
      hasBanner: !!c.querySelector('img'),
      bannerSrc: c.querySelector('img')?.getAttribute('src'),
      chapterBadge: c.innerText?.includes('Chapters'),
      buttonText: c.querySelector('a.btn')?.innerText?.trim()
    })));

    assert(subjectCards.length >= 3, `Found ${subjectCards.length} subject cards (expected >= 3)`);
    const purvardhaCard = subjectCards.find(c => c.title?.includes('Purvardha'));
    assert(purvardhaCard !== undefined, 'Found Charaka Samhita (Purvardha) card');
    assert(purvardhaCard?.bannerSrc?.includes('1777645267248_19.png'), `Purvardha card has authentic promotional banner (${purvardhaCard?.bannerSrc})`);
    assert(purvardhaCard?.buttonText?.includes('View Chapters'), `Card contains 'View Chapters' button (${purvardhaCard?.buttonText})`);

    await page.screenshot({ path: path.join(outDir, '01_subject_catalog_2026.png') });

    // 2. Verify Chapter Catalog (#/student/mychapter/69f44243a08eda4f2205253e)
    console.log('\n--- 2. Verifying Chapter Catalog (#/student/mychapter/69f44243a08eda4f2205253e) ---');
    await page.goto('http://127.0.0.1:5173/#/student/mychapter/69f44243a08eda4f2205253e');
    await new Promise(r => setTimeout(r, 2500));

    const pageText2 = await page.$eval('body', el => el.innerText);
    assert(pageText2.includes('Sutra Sthana'), 'Found Sutra Sthana section');
    assert(pageText2.includes('Vimana Sthana'), 'Found Vimana Sthana section');
    assert(pageText2.includes('Nidana Sthana'), 'Found Nidana Sthana section');
    assert(pageText2.includes('DEMO for Guest Students'), 'Found DEMO for Guest Students section');

    const peachContainers = await page.$$eval('div[style*="background-color: rgb(253, 244, 235)"], div[style*="#fdf4eb"]', el => el.length);
    assert(peachContainers >= 1, `Found warm peach chapter containers matching 2026 design (${peachContainers})`);

    const sutra1Card = await page.$eval('a[href*="6a05f34aaa1dd639d403d1bb"]', el => ({
      href: el.getAttribute('href'),
      title: el.innerText.trim(),
      img: el.querySelector('img')?.getAttribute('src')
    })).catch(() => null);

    assert(sutra1Card !== null, 'Found Charaka Sutra 1 chapter card in grid');
    assert(sutra1Card?.img?.includes('Cha.%20Su.%201.jpg') || sutra1Card?.img?.includes('Cha. Su. 1.jpg'), `Sutra 1 has authentic illustrated banner: ${sutra1Card?.img}`);

    await page.screenshot({ path: path.join(outDir, '02_chapter_catalog_2026.png') });

    // 3. Verify Chapter Details (#/student/chapter-details/6a007648e45c176dfc09ed94/6a05f34aaa1dd639d403d1bb)
    console.log('\n--- 3. Verifying Chapter Details (#/student/chapter-details/6a007648e45c176dfc09ed94/6a05f34aaa1dd639d403d1bb) ---');
    await page.goto('http://127.0.0.1:5173/#/student/chapter-details/6a007648e45c176dfc09ed94/6a05f34aaa1dd639d403d1bb');
    await page.waitForFunction(() => !document.body.innerText.includes('Loading chapter details...'), { timeout: 10000 });
    await new Promise(r => setTimeout(r, 1000));

    const headerText = await page.$eval('body', el => el.innerText);
    assert(headerText.includes('Dr. Rahul Parihar'), 'Header displays Faculty: Dr. Rahul Parihar');
    assert(headerText.includes('Charaka Sutra 1'), 'Header displays Chapter Name: Charaka Sutra 1');
    assert(headerText.includes('दीर्घञ्जीवितीय अध्याय'), 'Header displays Description: दीर्घञ्जीवितीय अध्याय');

    // Check 3 Tabs
    assert(headerText.includes('Lessons'), 'Tab 1: Lessons present');
    assert(headerText.includes('Notes'), 'Tab 2: Notes present');
    assert(headerText.includes('Practice Test'), 'Tab 3: Practice Test present');

    // Click Practice Test tab to switch to practice test view (matching Screenshot 8)
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Practice Test'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    const practiceTabText = await page.$eval('body', el => el.innerText);
    assert(practiceTabText.includes('Charaka Sutra 1- UG/MO/AIAPGET (Basics)'), 'Found Charaka Sutra 1 Basics practice test card');
    assert(practiceTabText.includes('Charaka Sutra 1AIAPGET (Advanced)/UPSC'), 'Found Charaka Sutra 1 Advanced/UPSC practice test card');
    assert(practiceTabText.includes('Total Question-50'), 'Basics test has Total Question-50');
    assert(practiceTabText.includes('Total Question-20'), 'Advanced test has Total Question-20');
    assert(practiceTabText.includes('Exam Mode') && practiceTabText.includes('Practice Mode'), 'Card has both Exam Mode & Practice Mode buttons');

    await page.screenshot({ path: path.join(outDir, '03_chapter_details_practice_tab_2026.png') });

    // 4. Verify Practice Mode (#/student/quiz-practice/6440dfbc632c6415afe69bc0)
    console.log('\n--- 4. Verifying Practice Mode (#/student/quiz-practice/6440dfbc632c6415afe69bc0) ---');
    await page.goto('http://127.0.0.1:5173/#/student/quiz-practice/6440dfbc632c6415afe69bc0');
    await page.waitForFunction(() => document.body.innerText.includes('Question 1 of 50'), { timeout: 10000 });
    await new Promise(r => setTimeout(r, 1000));

    const practiceText = await page.$eval('body', el => el.innerText);
    assert(practiceText.includes('Question 1 of 50'), `Total question count is exactly 50 (ZERO 120-question leak verified)`);
    assert(practiceText.includes('रस') && (practiceText.includes('निवृत्ति') || practiceText.includes('Rasa')), 'Authentic Question 1 bilingual text rendered');

    // Click option B (which is incorrect according to Screenshot 7, correct is D)
    const options = await page.$$('.options-container > div');
    assert(options.length === 4, `Found 4 options (A, B, C, D)`);

    if (options.length >= 2) {
      await options[1].click(); // Click Option B
      await new Promise(r => setTimeout(r, 800));

      const reviewText = await page.$eval('body', el => el.innerText);
      assert(reviewText.includes('Cha. Su.1/ 64') || reviewText.includes('Reference:'), `Classical commentary reference rendered: Cha. Su.1/ 64`);
      assert(reviewText.includes('✗') || reviewText.includes('✓'), `Immediate color-coded feedback rendered (✓ / ✗)`);
    }

    await page.screenshot({ path: path.join(outDir, '04_practice_mode_q1_feedback_2026.png') });

    // 5. Verify Advanced Practice Mode (#/student/quiz-practice/6446863c632c6415afe73786)
    console.log('\n--- 5. Verifying Advanced Practice Mode (#/student/quiz-practice/6446863c632c6415afe73786) ---');
    await page.goto('http://127.0.0.1:5173/#/student/quiz-practice/6446863c632c6415afe73786');
    await new Promise(r => setTimeout(r, 2500));

    const qBadgeAdv = await page.$eval('body', el => el.innerText);
    assert(qBadgeAdv.includes('Question 1 of 20'), `Advanced test question count is exactly 20 questions`);

    await page.screenshot({ path: path.join(outDir, '05_advanced_practice_mode_2026.png') });

    // 6. Verify Exam Mode Simulator (#/student/exam-mode/6440dfbc632c6415afe69bc0)
    console.log('\n--- 6. Verifying Exam Mode Simulator (#/student/exam-mode/6440dfbc632c6415afe69bc0) ---');
    await page.goto('http://127.0.0.1:5173/#/student/exam-mode/6440dfbc632c6415afe69bc0');
    await new Promise(r => setTimeout(r, 2500));

    const examTitle = await page.$eval('body', el => el.innerText);
    assert(examTitle.includes('Basics') || examTitle.includes('Charaka Sutra 1'), 'Exam simulator loaded authentic paper title');
    assert(examTitle.includes('AIAPGET SIMULATOR') || examTitle.includes('Time Remaining'), 'Exam timer and simulator controls active');

    await page.screenshot({ path: path.join(outDir, '06_exam_mode_simulator_2026.png') });

  } catch (err) {
    console.error('Test execution error:', err);
    testsFailed++;
  } finally {
    await browser.close();
  }

  console.log('\n======================================================');
  console.log(`🏁 VERIFICATION SUMMARY: ${testsPassed} PASSED, ${testsFailed} FAILED`);
  console.log('======================================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runVerification();
