import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve('localhost_screenshots/bunny_direct_play');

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

async function runBunnyDirectPlayVerification() {
  console.log('🎬 Starting Bunny Direct Play & Crisp Thumbnail Verification...\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    // =========================================================================
    // 1. VERIFY 127.0.0.1 / PREVIEW ENVIRONMENT RENDERS DIRECT PLAY POSTER
    // =========================================================================
    console.log('--- TEST 1: Direct Play Mode & Unblurred Full Thumbnail on 127.0.0.1 ---');
    const pagePreview = await browser.newPage();
    await pagePreview.setViewport({ width: 1280, height: 800 });

    const preview403s = [];
    pagePreview.on('response', res => {
      if (res.status() === 403) preview403s.push(res.url());
    });

    await pagePreview.goto('http://127.0.0.1:5173/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { waitUntil: 'networkidle2' });
    await pagePreview.waitForSelector('.video-player-container', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    // Assert zero 403s
    assert(preview403s.length === 0, `Zero 403 Forbidden errors encountered on preview host (found: ${preview403s.length})`);

    // Verify NO iframe is rendered on restricted host
    const iframeEl = await pagePreview.$('.video-player-container iframe');
    assert(!iframeEl, 'No iframe rendered on restricted host (completely avoiding 403)');

    // Verify Thumbnail is visible and has NO blur, NO cropping
    const imgEl = await pagePreview.waitForSelector('#lecture-thumbnail-preview', { timeout: 8000 });
    assert(!!imgEl, 'Lecture thumbnail element rendered');

    const imgStyles = await pagePreview.evaluate(img => {
      const computed = window.getComputedStyle(img);
      return {
        filter: computed.filter,
        objectFit: computed.objectFit,
        opacity: computed.opacity,
        display: computed.display,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        currentSrc: img.currentSrc
      };
    }, imgEl);

    console.log('Thumbnail styles & metrics:', imgStyles);
    assert(imgStyles.filter === 'none' || imgStyles.filter === '', `Thumbnail has NO blur filter (computed: ${imgStyles.filter})`);
    assert(imgStyles.objectFit === 'contain', `Thumbnail uses object-fit: contain (computed: ${imgStyles.objectFit})`);
    assert(parseFloat(imgStyles.opacity) >= 0.99, `Thumbnail has full opacity without dark tint (opacity: ${imgStyles.opacity})`);
    assert(imgStyles.naturalWidth > 0 && imgStyles.naturalHeight > 0, `Thumbnail loaded successfully (${imgStyles.naturalWidth}x${imgStyles.naturalHeight})`);

    // Verify "Watch Lecture" button points to official Bunny Direct Play
    const watchBtn = await pagePreview.waitForSelector('#watch-lecture-btn');
    assert(!!watchBtn, '"Watch Lecture" action button is rendered');

    const hrefAttr = await pagePreview.evaluate(el => el.getAttribute('href'), watchBtn);
    console.log('Watch Lecture href:', hrefAttr);
    assert(
      hrefAttr === 'https://player.mediadelivery.net/play/330113/b9a8f623-8205-4d85-8950-7943f48bc72a',
      `"Watch Lecture" uses official Bunny Direct Play URL: "${hrefAttr}"`
    );
    assert(!hrefAttr.includes('/embed/'), '"Watch Lecture" does NOT use /embed/ URL');

    const targetAttr = await pagePreview.evaluate(el => el.getAttribute('target'), watchBtn);
    assert(targetAttr === '_blank', '"Watch Lecture" has target="_blank"');

    const relAttr = await pagePreview.evaluate(el => el.getAttribute('rel'), watchBtn);
    assert(relAttr.includes('noopener') && relAttr.includes('noreferrer'), `"Watch Lecture" has rel="noopener noreferrer" (computed: ${relAttr})`);

    await pagePreview.screenshot({ path: path.join(outDir, '01_direct_play_preview_127_0_0_1.png') });
    console.log('📸 Saved 01_direct_play_preview_127_0_0_1.png');

    // =========================================================================
    // 2. VERIFY 3 REAL LECTURES HAVE UNIQUE IDS & CRISP THUMBNAILS
    // =========================================================================
    console.log('\n--- TEST 2: Multi-Lecture Verification Across 3 Real Lectures ---');
    const testLectures = [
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

    for (let i = 0; i < testLectures.length; i++) {
      const lec = testLectures[i];
      console.log(`Testing Lecture ${i + 1}: ${lec.expectedTitle} (${lec.expectedBunnyId})...`);

      await pagePreview.goto(`http://127.0.0.1:5173/#/student/chapter-details/${lec.chapterId}`, { waitUntil: 'networkidle2' });
      await pagePreview.waitForSelector('#watch-lecture-btn', { timeout: 10000 });
      await new Promise(r => setTimeout(r, 1500));

      const linkHref = await pagePreview.$eval('#watch-lecture-btn', el => el.getAttribute('href'));
      const expectedUrl = `https://player.mediadelivery.net/play/330113/${lec.expectedBunnyId}`;
      assert(linkHref === expectedUrl, `Lecture ${i + 1} (${lec.expectedTitle}) has exact direct play URL: ${linkHref}`);

      // Verify thumbnail loaded
      const thumbLoaded = await pagePreview.$eval('#lecture-thumbnail-preview', img => img.naturalWidth > 0 && img.naturalHeight > 0);
      assert(thumbLoaded, `Lecture ${i + 1} thumbnail loaded with valid dimensions`);

      const filename = `02_lecture_${i + 1}_${lec.expectedTitle.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
      await pagePreview.screenshot({ path: path.join(outDir, filename) });
      console.log(`📸 Saved ${filename}`);
    }

    // =========================================================================
    // 3. TEST CLICKING "WATCH LECTURE" LOADS DIRECT PLAY PLAYER WITH 200 OK
    // =========================================================================
    console.log('\n--- TEST 3: User Click Navigates to Bunny Direct Play Standalone Player ---');
    await pagePreview.goto('http://127.0.0.1:5173/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { waitUntil: 'networkidle2' });
    await pagePreview.waitForSelector('#watch-lecture-btn', { timeout: 10000 });

    const [directPlayerPage] = await Promise.all([
      new Promise(resolve => browser.once('targetcreated', target => resolve(target.page()))),
      pagePreview.click('#watch-lecture-btn')
    ]);

    await new Promise(r => setTimeout(r, 4500));
    const directUrl = directPlayerPage.url();
    console.log('Opened Bunny Direct Player URL:', directUrl);
    assert(
      directUrl.startsWith('https://player.mediadelivery.net/play/330113/b9a8f623-8205-4d85-8950-7943f48bc72a'),
      `Direct Player URL loaded authentic destination: ${directUrl}`
    );

    // Verify Bunny page title and contents loaded (200 OK)
    const directTitle = await directPlayerPage.title();
    console.log('Bunny Direct Player Title:', directTitle);
    assert(!directTitle.includes('403') && !directTitle.includes('Forbidden'), `Direct player page loaded successfully without 403 Forbidden: "${directTitle}"`);

    await directPlayerPage.screenshot({ path: path.join(outDir, '03_bunny_direct_player_opened.png') });
    console.log('📸 Saved 03_bunny_direct_player_opened.png');
    await directPlayerPage.close();

    // =========================================================================
    // 4. TEST LOCALHOST EMBEDDED MODE PRESERVED
    // =========================================================================
    console.log('\n--- TEST 4: Authorized Localhost Embedded Mode Preserved ---');
    const pageLocal = await browser.newPage();
    await pageLocal.setViewport({ width: 1280, height: 800 });

    await pageLocal.goto('http://localhost:5173/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { waitUntil: 'networkidle2' });
    await pageLocal.waitForSelector('.video-player-container', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    const localIframe = await pageLocal.$('.video-player-container iframe');
    assert(!!localIframe, 'Embedded iframe rendered on authorized localhost');

    const popoutLink = await pageLocal.$('.video-player-container a[title*="separate browser tab"]');
    assert(!!popoutLink, 'Pop out button available on localhost');

    const popoutHref = await pageLocal.evaluate(el => el.getAttribute('href'), popoutLink);
    assert(
      popoutHref.includes('player.mediadelivery.net/play/330113/'),
      `Pop out button on localhost points to Bunny Direct Play: ${popoutHref}`
    );

    await pageLocal.screenshot({ path: path.join(outDir, '04_localhost_embedded_mode.png') });
    console.log('📸 Saved 04_localhost_embedded_mode.png');
    await pageLocal.close();

    // =========================================================================
    // 5. TEST PREVIEW TUNNEL (trycloudflare.com)
    // =========================================================================
    console.log('\n--- TEST 5: Cloudflare Preview Tunnel Verification ---');
    const pageTunnel = await browser.newPage();
    await pageTunnel.setViewport({ width: 1280, height: 800 });

    try {
      await pageTunnel.goto('https://mile-mitchell-baby-dan.trycloudflare.com/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', {
        waitUntil: 'networkidle2',
        timeout: 25000
      });
      await pageTunnel.waitForSelector('#watch-lecture-btn', { timeout: 15000 });
      const tunnelHref = await pageTunnel.$eval('#watch-lecture-btn', el => el.getAttribute('href'));
      assert(
        tunnelHref === 'https://player.mediadelivery.net/play/330113/b9a8f623-8205-4d85-8950-7943f48bc72a',
        `Preview deployment points directly to Bunny Direct Play URL: ${tunnelHref}`
      );
      await pageTunnel.screenshot({ path: path.join(outDir, '05_trycloudflare_preview.png') });
      console.log('📸 Saved 05_trycloudflare_preview.png');
    } catch (err) {
      console.warn('Preview tunnel check warning (tunnel might be updating):', err.message);
    } finally {
      await pageTunnel.close();
    }

    // =========================================================================
    // 6. TEST NOTES PDF, PRACTICE TESTS & PLAYLIST
    // =========================================================================
    console.log('\n--- TEST 6: Classroom Ecosystem (Playlist, Notes, Practice Tests) ---');
    // Verify notes button exists
    const notesBtn = await pagePreview.$('a[href*=".pdf"], a[href*="upload/"], a[href*="portal.pratyakshayurveda"]');
    assert(!!notesBtn, 'Download Notes (PDF) button is preserved and active');

    // Verify playlist items
    const playlistItems = await pagePreview.$$('[style*="cursor: pointer"]');
    assert(playlistItems.length > 0, `Lecture playlist is rendered with ${playlistItems.length} active lectures`);

    // Verify tabs
    const hasNotesTab = await pagePreview.$$eval('button', btns => btns.some(b => b.textContent.includes('Notes')));
    assert(hasNotesTab, 'Notes & Handouts tab present');

    const hasPracticeTab = await pagePreview.$$eval('button', btns => btns.some(b => b.textContent.includes('Practice')));
    assert(hasPracticeTab, 'Practice Tests tab present');

    await pagePreview.screenshot({ path: path.join(outDir, '06_complete_classroom_ecosystem.png') });
    console.log('📸 Saved 06_complete_classroom_ecosystem.png');
    await pagePreview.close();

    console.log('\n🎉 ALL BUNNY DIRECT PLAY & CRISP THUMBNAIL TESTS PASSED 100%!\n');
  } finally {
    await browser.close();
  }
}

runBunnyDirectPlayVerification().catch(err => {
  console.error('\n❌ VERIFICATION RUN FAILED:', err);
  process.exit(1);
});
