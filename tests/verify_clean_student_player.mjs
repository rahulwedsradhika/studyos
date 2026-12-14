import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve('localhost_screenshots/clean_student_player');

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

async function verifyCleanStudentPlayer() {
  console.log('🎬 Starting Clean Student Video Player Verification...\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    const failed403s = [];
    page.on('response', res => {
      if (res.status() === 403) {
        failed403s.push(res.url());
      }
    });

    // =========================================================================
    // 1. VERIFY INITIAL LANDING STATE (Thumbnail + Centered Play Icon)
    // =========================================================================
    console.log('--- TEST 1: Initial Landing State (Thumbnail + Play Icon) ---');
    await page.goto('http://127.0.0.1:5173/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { 
      waitUntil: 'networkidle2' 
    });
    await page.waitForSelector('.video-player-container', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 2000));

    // Verify thumbnail is visible
    const thumbEl = await page.$('#lecture-thumbnail-preview');
    assert(!!thumbEl, 'Lecture thumbnail is visible on initial landing');

    const thumbStyles = await page.evaluate(img => {
      const computed = window.getComputedStyle(img);
      return {
        filter: computed.filter,
        objectFit: computed.objectFit,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight
      };
    }, thumbEl);
    console.log('Thumbnail styles:', thumbStyles);
    assert(thumbStyles.filter === 'none' || thumbStyles.filter === '', 'Thumbnail has no blur/filter');
    assert(thumbStyles.objectFit === 'contain', 'Thumbnail has object-fit: contain');
    assert(thumbStyles.naturalWidth > 0 && thumbStyles.naturalHeight > 0, 'Thumbnail image successfully loaded');

    // Verify Play button
    const playBtn = await page.$('#play-video-btn');
    assert(!!playBtn, 'Prominent centered play button icon is rendered on thumbnail');

    // Verify NO iframe is mounted yet before user clicks play
    const iframeBeforePlay = await page.$('.video-player-container iframe');
    assert(!iframeBeforePlay, 'No iframe mounted yet on landing (waiting for student play click)');

    // Verify Metadata Card: Only Title, Faculty, Duration
    const metaCardText = await page.$eval('.editorial-card', el => el.innerText);
    console.log('Classroom card preview:', metaCardText.slice(0, 150).replace(/\n/g, ' '));
    assert(metaCardText.includes('Trividha Karma') || metaCardText.includes('Dr. Rahul Parihar'), 'Title and faculty rendered');
    
    // Assert NO technical/CDN/Bunny clutter
    assert(!metaCardText.includes('Authenticated Stream'), 'No "Authenticated Stream" badge');
    assert(!metaCardText.includes('Bunny Direct Player'), 'No "Bunny Direct Player" badge');
    assert(!metaCardText.includes('Embedded Stream'), 'No "Embedded Stream" badge');
    assert(!metaCardText.includes('CDN ID'), 'No "CDN ID" string');
    assert(!metaCardText.includes('standalone player with high-fidelity'), 'No Bunny technical explanation text');

    // Assert NO external redirect links
    const externalWatchBtn = await page.$('#watch-lecture-btn');
    assert(!externalWatchBtn, 'No external redirect button rendered');

    await page.screenshot({ path: path.join(outDir, '01_landing_thumbnail_with_play_button.png') });
    console.log('📸 Saved 01_landing_thumbnail_with_play_button.png');

    // =========================================================================
    // 2. VERIFY CLICKING PLAY BUTTON STARTS IN-PAGE STREAM
    // =========================================================================
    console.log('\n--- TEST 2: Clicking Play Starts In-Page Video Playback ---');
    await page.click('#play-video-btn');
    console.log('Clicked play button...');

    await page.waitForSelector('.active-lecture-iframe', { timeout: 8000 });
    const iframeEl = await page.$('.active-lecture-iframe');
    assert(!!iframeEl, 'Embedded iframe immediately mounted inside the page');

    const iframeSrc = await page.evaluate(el => el.getAttribute('src'), iframeEl);
    console.log('Active iframe src:', iframeSrc);
    assert(iframeSrc.includes('autoplay=true'), 'Iframe src includes autoplay=true for immediate playback');

    const refPolicy = await page.evaluate(el => el.getAttribute('referrerpolicy'), iframeEl);
    assert(refPolicy === 'no-referrer', 'Iframe uses referrerpolicy="no-referrer" for universal playback');

    // Wait for Bunny frame to load
    await new Promise(r => setTimeout(r, 4000));
    const bunnyFrame = page.frames().find(f => f.url().includes('iframe.mediadelivery.net'));
    assert(!!bunnyFrame, 'Bunny stream player frame loaded inside the classroom');

    const frameTitle = await bunnyFrame.title();
    console.log('Bunny frame title:', frameTitle);
    assert(!frameTitle.includes('403') && !frameTitle.includes('Forbidden'), 'Zero 403 Forbidden in frame title');

    const frameHtml = await bunnyFrame.content();
    assert(!frameHtml.includes('<title> 403 </title>'), 'Zero 403 in frame HTML');
    assert(frameHtml.includes('bunny-stream-video') || frameHtml.includes('playlist.m3u8') || frameHtml.includes('media-controller'), 'Adaptive HLS video stream initialized');

    assert(failed403s.length === 0, `Zero 403 network responses (actual: ${failed403s.length})`);

    await page.screenshot({ path: path.join(outDir, '02_video_playing_in_place.png') });
    console.log('📸 Saved 02_video_playing_in_place.png');

    // =========================================================================
    // 3. VERIFY PLAYLIST SWITCHING RESETS TO NEW LECTURE THUMBNAIL + PLAY
    // =========================================================================
    console.log('\n--- TEST 3: Multi-Lecture Chapter Playlist Switching ---');
    const page2 = await browser.newPage();
    await page2.setViewport({ width: 1280, height: 800 });
    await page2.goto('http://127.0.0.1:5173/#/student/chapter-details/6a05f34aaa1dd639d403d1bb', { 
      waitUntil: 'domcontentloaded' 
    });
    await page2.waitForSelector('.lecture-playlist-item', { timeout: 12000 });
    await new Promise(r => setTimeout(r, 1500));

    const playlistItems = await page2.$$('.lecture-playlist-item');
    console.log(`Found ${playlistItems.length} playlist lectures in Charaka Sutra 1.`);
    assert(playlistItems.length >= 2, 'Chapter has at least 2 lectures for switching test');
    
    // Switch to lecture 2
    await playlistItems[1].click();
    console.log('Clicked Lecture 2 in playlist...');
    await new Promise(r => setTimeout(r, 1500));

    // Verify metadata updated to lecture 2
    const lecture2Title = await page2.$eval('.editorial-card h2', el => el.innerText);
    console.log('Lecture 2 Title:', lecture2Title);
    assert(lecture2Title.length > 0, `Lecture 2 title rendered: "${lecture2Title}"`);

    // Verify thumbnail & play button appear ready for lecture 2
    const newThumbEl = await page2.$('#lecture-thumbnail-preview');
    assert(!!newThumbEl, 'New lecture thumbnail is displayed after switching');

    const newPlayBtn = await page2.$('#play-video-btn');
    assert(!!newPlayBtn, 'Play button ready for Lecture 2');

    // Click play on lecture 2
    await page2.click('#play-video-btn');
    await page2.waitForSelector('.active-lecture-iframe', { timeout: 8000 });
    const lec2IframeSrc = await page2.$eval('.active-lecture-iframe', el => el.getAttribute('src'));
    console.log('Lecture 2 playing iframe src:', lec2IframeSrc);
    assert(lec2IframeSrc.includes('autoplay=true'), 'Lecture 2 iframe plays with autoplay=true');

    await page2.screenshot({ path: path.join(outDir, '03_switched_lesson_in_playlist.png') });
    console.log('📸 Saved 03_switched_lesson_in_playlist.png');
    await page2.close();

    console.log('\n🎉 ALL CLEAN STUDENT VIDEO PLAYER TESTS PASSED 100%!\n');
  } finally {
    await browser.close();
  }
}

verifyCleanStudentPlayer().catch(err => {
  console.error('\n❌ VERIFICATION RUN FAILED:', err);
  process.exit(1);
});
