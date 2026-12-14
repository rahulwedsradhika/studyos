import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve('localhost_screenshots/external_player_mode');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAIL: ${message}`);
    throw new Error(message);
  } else {
    console.log(`✅ PASS: ${message}`);
  }
}

async function runExternalPlayerVerification() {
  console.log('🎬 Starting External Bunny Stream Player Mode Verification...\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    // =========================================================================
    // 1. VERIFY LOCALHOST EMBEDDED MODE PRESERVED
    // =========================================================================
    console.log('--- TEST 1: Localhost Embedded Mode Preserved (http://localhost:3001) ---');
    const pageLocal = await browser.newPage();
    await pageLocal.setViewport({ width: 1280, height: 800 });

    const local403s = [];
    pageLocal.on('response', res => {
      if (res.status() === 403) local403s.push(res.url());
    });

    await pageLocal.goto('http://localhost:3001/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { waitUntil: 'networkidle2' });
    await pageLocal.waitForSelector('.video-player-container', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    // Verify embedded iframe rendered on localhost
    const iframeEl = await pageLocal.$('.video-player-container iframe');
    assert(!!iframeEl, 'Embedded iframe rendered by default on authorized localhost');

    // Verify Pop out button is available for opening external tab from localhost
    const popoutBtn = await pageLocal.$('.video-player-container a[title*="separate browser tab"]');
    assert(!!popoutBtn, 'Pop out button rendered in embedded player overlay');

    // Verify zero 403 errors
    assert(local403s.length === 0, 'Zero 403 errors on localhost embedded playback');

    await pageLocal.screenshot({ path: path.join(outDir, '01_localhost_embedded_mode.png') });
    console.log('📸 Saved 01_localhost_embedded_mode.png');
    await pageLocal.close();

    // =========================================================================
    // 2. VERIFY EXTERNAL PLAYER MODE ON PREVIEW / 127.0.0.1 HOST
    // =========================================================================
    console.log('\n--- TEST 2: External Player Mode Poster on 127.0.0.1 (Preview Simulation) ---');
    const pagePreview = await browser.newPage();
    await pagePreview.setViewport({ width: 1280, height: 800 });

    await pagePreview.goto('http://127.0.0.1:3001/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { waitUntil: 'networkidle2' });
    await pagePreview.waitForSelector('.video-player-container', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    // Verify NO broken iframe is rendered automatically
    const previewIframe = await pagePreview.$('.video-player-container iframe');
    assert(!previewIframe, 'No broken iframe rendered automatically in external player mode');

    // Verify poster is rendered
    const poster = await pagePreview.$('.external-player-poster');
    assert(!!poster, 'Polished video poster rendered');

    // Verify Watch Lecture button
    const watchBtn = await pagePreview.$('#watch-lecture-btn');
    assert(!!watchBtn, '"Watch Lecture" button is present on poster');

    const targetAttr = await pagePreview.evaluate(el => el.getAttribute('target'), watchBtn);
    assert(targetAttr === '_blank', '"Watch Lecture" button configured with target="_blank"');

    const relAttr = await pagePreview.evaluate(el => el.getAttribute('rel'), watchBtn);
    assert(relAttr === 'noopener', '"Watch Lecture" button configured with rel="noopener"');

    const hrefAttr = await pagePreview.evaluate(el => el.getAttribute('href'), watchBtn);
    assert(
      hrefAttr.includes('iframe.mediadelivery.net') && 
      hrefAttr.includes('330113') && 
      hrefAttr.includes('b9a8f623-8205-4d85-8950-7943f48bc72a'),
      `"Watch Lecture" points to authentic Bunny URL with lecture own ID: "${hrefAttr}"`
    );

    // Verify visual new tab indication
    const newTabNotice = await pagePreview.$eval('.external-player-poster', el => el.innerText);
    assert(
      newTabNotice.includes('separate browser tab') || newTabNotice.includes('new tab'),
      'Clear visual indication that playback opens in a separate browser tab'
    );

    await pagePreview.screenshot({ path: path.join(outDir, '02_external_player_poster.png') });
    console.log('📸 Saved 02_external_player_poster.png');

    // =========================================================================
    // 3. MULTI-LECTURE AUTHENTIC URL VERIFICATION (3 Real Lectures)
    // =========================================================================
    console.log('\n--- TEST 3: Multi-Lecture Authentic URL Verification (3 Real Lectures) ---');
    const lectures = [
      {
        chapterId: '6a3d2ef413a04e45e2732c6a',
        expectedTitle: 'Trividha Karma',
        expectedBunnyId: 'b9a8f623-8205-4d85-8950-7943f48bc72a'
      },
      {
        chapterId: '6a018d2b7a2ab56df334ea51',
        expectedTitle: 'Charaka Sutra 17',
        expectedBunnyId: 'a332cfc3-37f5-4e1b-a558-5d7c14ad167f'
      },
      {
        chapterId: '6a0499ca29390d46354191ef',
        expectedTitle: 'Rasashastra',
        expectedBunnyId: 'a67d62aa-fc39-473f-b3a7-a82d240aa892'
      }
    ];

    for (let i = 0; i < lectures.length; i++) {
      const lec = lectures[i];
      await pagePreview.goto(`http://127.0.0.1:3001/#/student/chapter-details/${lec.chapterId}`, { waitUntil: 'networkidle2' });
      await pagePreview.waitForSelector('#watch-lecture-btn', { timeout: 10000 });

      const linkHref = await pagePreview.$eval('#watch-lecture-btn', el => el.getAttribute('href'));
      assert(linkHref.includes(lec.expectedBunnyId), `Lecture ${i + 1} (${lec.expectedTitle}) has authentic Bunny ID ${lec.expectedBunnyId}`);

      // Verify no shared fake sample ID is used
      assert(!linkHref.includes('sample') && !linkHref.includes('BigBuckBunny'), `Lecture ${i + 1} does not use any fake sample URL`);

      await pagePreview.screenshot({ path: path.join(outDir, `03_lecture_${i + 1}_${lec.expectedTitle.replace(/[^a-zA-Z0-9]/g, '_')}_poster.png`) });
      console.log(`📸 Saved 03_lecture_${i + 1}_..._poster.png`);
    }

    // =========================================================================
    // 4. TEST CLICKING WATCH LECTURE OPENS NEW TAB
    // =========================================================================
    console.log('\n--- TEST 4: User Interaction - Clicking Watch Lecture Opens New Tab ---');
    await pagePreview.goto('http://127.0.0.1:3001/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { waitUntil: 'networkidle2' });
    await pagePreview.waitForSelector('#watch-lecture-btn', { timeout: 10000 });

    const [newPage] = await Promise.all([
      new Promise(resolve => browser.once('targetcreated', target => resolve(target.page()))),
      pagePreview.click('#watch-lecture-btn')
    ]);

    await new Promise(r => setTimeout(r, 4000));
    const openedUrl = newPage.url();
    console.log('Opened new tab URL:', openedUrl);
    assert(
      openedUrl.startsWith('https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a'),
      `New tab navigated to exact official Bunny Stream player: "${openedUrl}"`
    );

    await newPage.screenshot({ path: path.join(outDir, '04_clicked_watch_lecture_new_tab.png') });
    console.log('📸 Saved 04_clicked_watch_lecture_new_tab.png');
    await newPage.close();
    await pagePreview.close();

    // =========================================================================
    // 5. TEST LESSON PLAYLIST NAVIGATION & STUDY NOTES
    // =========================================================================
    console.log('\n--- TEST 5: Lesson Playlist Navigation, Notes & Practice Modes Active ---');
    const pageNav = await browser.newPage();
    await pageNav.setViewport({ width: 1280, height: 800 });
    await pageNav.goto('http://127.0.0.1:3001/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { waitUntil: 'networkidle2' });
    await pageNav.waitForSelector('.video-player-container', { timeout: 10000 });

    // Verify PDF notes button
    const notesBtn = await pageNav.$('a[href*=".pdf"], a[href*="upload/"], a[href*="portal.pratyakshayurveda"]');
    assert(!!notesBtn, 'Download Notes (PDF) button preserved and functional');

    // Verify playlist sidebar items
    const playlistItems = await pageNav.$$('[style*="cursor: pointer"]');
    assert(playlistItems.length > 0, `Lecture playlist is rendered with ${playlistItems.length} active items`);

    // Verify tabs
    const hasNotesTab = await pageNav.$$eval('button', btns => btns.some(b => b.textContent.includes('Notes')));
    assert(hasNotesTab, 'Notes & Handouts tab present and verified');

    await pageNav.screenshot({ path: path.join(outDir, '05_classroom_learning_context.png') });
    console.log('📸 Saved 05_classroom_learning_context.png');
    await pageNav.close();

    console.log('\n🎉 ALL EXTERNAL PLAYER MODE TESTS PASSED WITH 100% FIDELITY!\n');
  } finally {
    await browser.close();
  }
}

runExternalPlayerVerification().catch(err => {
  console.error('\n❌ VERIFICATION FAILED:', err);
  process.exit(1);
});
