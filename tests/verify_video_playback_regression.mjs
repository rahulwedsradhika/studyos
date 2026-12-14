import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve('localhost_screenshots/video_regression');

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

async function runRegressionSuite() {
  console.log('🎬 Starting Pratyaksh Ayurveda 2.0 Video Playback Regression Suite...\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    // =========================================================================
    // SCENARIO 1: Authorized Hostname (localhost:3001) - Authentic Video 1
    // =========================================================================
    console.log('--- TEST 1: Authorized Origin (http://localhost:3001) ---');
    const pageLocal = await browser.newPage();
    await pageLocal.setViewport({ width: 1280, height: 800 });

    const localReqErrors = [];
    pageLocal.on('response', res => {
      if (res.status() === 403 && (res.url().includes('mediadelivery') || res.url().includes('b-cdn.net'))) {
        localReqErrors.push(res.url());
      }
    });

    await pageLocal.goto('http://localhost:3001/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { waitUntil: 'networkidle2' });
    await pageLocal.waitForSelector('.video-player-container', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 3000));

    // Verify iframe rendered directly without blocking overlay
    const iframeEl = await pageLocal.$('.video-player-container iframe');
    assert(!!iframeEl, 'Iframe rendered on authorized localhost origin');

    const iframeSrc = await pageLocal.evaluate(el => el.getAttribute('src'), iframeEl);
    assert(iframeSrc.includes('330113') && iframeSrc.includes('b9a8f623-8205-4d85-8950-7943f48bc72a'), 'Iframe src contains Library 330113 and genuine Bunny ID');

    const referrerPolicy = await pageLocal.evaluate(el => el.getAttribute('referrerpolicy'), iframeEl);
    assert(referrerPolicy === 'strict-origin-when-cross-origin', 'Iframe configured with referrerPolicy="strict-origin-when-cross-origin"');

    // Check subframe loaded
    const frames = pageLocal.frames();
    const videoSubframe = frames.find(f => f.url().includes('mediadelivery.net/embed/330113'));
    assert(!!videoSubframe, 'Bunny.net Stream subframe mounted');
    const subframeTitle = await videoSubframe.title();
    assert(!subframeTitle.includes('403'), `Subframe loaded without 403 error (Title: "${subframeTitle}")`);

    // Verify PDF notes link
    const pdfBtn = await pageLocal.$('a[href*=".pdf"], a[href*="upload/"]');
    console.log('PDF Notes Link present:', !!pdfBtn);

    // Verify no 403 errors on CDN resources
    assert(localReqErrors.length === 0, 'Zero 403 CDN errors encountered on localhost:3001');

    await pageLocal.screenshot({ path: path.join(outDir, '01_authorized_localhost_playback.png') });
    console.log('📸 Saved 01_authorized_localhost_playback.png');
    await pageLocal.close();

    // =========================================================================
    // SCENARIO 2: Disallowed Raw IP Origin (127.0.0.1:3001) - Clean Error & Action
    // =========================================================================
    console.log('\n--- TEST 2: Disallowed Raw IP (http://127.0.0.1:3001) Handling ---');
    const pageIp = await browser.newPage();
    await pageIp.setViewport({ width: 1280, height: 800 });

    await pageIp.goto('http://127.0.0.1:3001/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { waitUntil: 'networkidle2' });
    await pageIp.waitForSelector('.video-player-container', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    // Verify user is NOT shown a broken raw Bunny 403 iframe, but the clean informative card
    const warningHeading = await pageIp.$eval('.video-player-container h4', el => el.textContent).catch(() => '');
    assert(warningHeading.includes('127.0.0.1') || warningHeading.includes('Restricted'), `Informative origin warning displayed: "${warningHeading}"`);

    // Verify one-click switch to localhost button exists
    const switchBtn = await pageIp.$('.video-player-container a[href*="localhost"]');
    assert(!!switchBtn, '1-Click "Switch to http://localhost" button rendered');
    const switchHref = await pageIp.evaluate(el => el.getAttribute('href'), switchBtn);
    assert(switchHref.startsWith('http://localhost:3001'), `Switch URL correctly targets localhost:3001 ("${switchHref}")`);

    // Verify "Attempt playback anyway" button exists
    const attemptBtn = await pageIp.$('.video-player-container button');
    assert(!!attemptBtn, '"Attempt playback anyway" fallback button rendered');

    await pageIp.screenshot({ path: path.join(outDir, '02_disallowed_ip_clean_warning.png') });
    console.log('📸 Saved 02_disallowed_ip_clean_warning.png');

    // Click "Attempt playback anyway" and verify iframe mounts
    await attemptBtn.click();
    await new Promise(r => setTimeout(r, 1000));
    const mountedIframe = await pageIp.$('.video-player-container iframe');
    assert(!!mountedIframe, 'Iframe mounts on explicit user attempt override');

    await pageIp.screenshot({ path: path.join(outDir, '02b_disallowed_ip_override_attempt.png') });
    console.log('📸 Saved 02b_disallowed_ip_override_attempt.png');
    await pageIp.close();

    // =========================================================================
    // SCENARIO 3: Multi-Video Verification on Localhost (3 Authentic Lectures)
    // =========================================================================
    console.log('\n--- TEST 3: Multi-Video Verification across Curriculum ---');
    const testLectures = [
      {
        chapterId: '6a018d2b7a2ab56df334ea51',
        expectedTitle: 'Charaka Sutra 17',
        expectedBunnyId: 'a332cfc3-37f5-4e1b-a558-5d7c14ad167f'
      },
      {
        chapterId: '6a0499ca29390d46354191ef',
        expectedTitle: 'Rasashastra',
        expectedBunnyId: 'a67d62aa-fc39-473f-b3a7-a82d240aa892'
      },
      {
        chapterId: '6a0498f548f15c4638642ec2',
        expectedTitle: 'Kashyapa Sutra 19 - 20',
        expectedBunnyId: '7068f6a4-2b16-43a7-b097-eea2484b259b'
      }
    ];

    for (let i = 0; i < testLectures.length; i++) {
      const lec = testLectures[i];
      const pageLec = await browser.newPage();
      await pageLec.setViewport({ width: 1280, height: 800 });

      await pageLec.goto(`http://localhost:3001/#/student/chapter-details/${lec.chapterId}`, { waitUntil: 'networkidle2' });
      await pageLec.waitForSelector('.video-player-container iframe', { timeout: 10000 });

      const src = await pageLec.$eval('.video-player-container iframe', el => el.getAttribute('src'));
      assert(src.includes(lec.expectedBunnyId), `Lecture ${i + 1} (${lec.expectedTitle}) loaded authentic Bunny ID ${lec.expectedBunnyId}`);

      await pageLec.screenshot({ path: path.join(outDir, `03_lecture_${i + 1}_${lec.expectedTitle.replace(/[^a-zA-Z0-9]/g, '_')}.png`) });
      console.log(`📸 Saved 03_lecture_${i + 1}_...png`);
      await pageLec.close();
    }

    console.log('\n🎉 ALL REGRESSION SUITE TESTS PASSED WITH 100% FIDELITY!\n');
  } finally {
    await browser.close();
  }
}

runRegressionSuite().catch(err => {
  console.error('\n❌ REGRESSION SUITE FAILED:', err);
  process.exit(1);
});

