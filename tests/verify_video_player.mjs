import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const URL1 = 'http://localhost:5173/#/chapter-details/6a00a211f5e2c66dfa834304';
const URL2 = 'http://localhost:5173/#/student/chapter-details/6a00a211f5e2c66dfa834304';

const artifactScreenshot = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b\\lecture_player_fixed.png';

async function verifyVideoPlayer() {
  console.log('--- VERIFYING LECTURE PLAYER REPAIR ---');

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
      const txt = msg.text();
      // Ignore transient network aborts during cross-page navigation
      if (!txt.includes('Failed to fetch')) {
        console.log('Browser console error:', txt);
        consoleErrors.push(txt);
      }
    }
  });

  console.log(`\nNavigating to: ${URL1}`);
  await page.goto(URL1, { waitUntil: 'networkidle2' });
  await page.waitForSelector('.video-player-container', { timeout: 8000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 1000));

  const metrics1 = await page.evaluate(() => {
    const playerContainer = document.querySelector('.video-player-container');
    const iframe = document.querySelector('.video-player-container iframe');
    const video = document.querySelector('.video-player-container video');
    const breadcrumb = document.querySelector('.breadcrumb');
    const breadcrumbItems = Array.from(document.querySelectorAll('.breadcrumb-item')).map(el => el.innerText);

    const cRect = playerContainer ? playerContainer.getBoundingClientRect() : null;
    const mediaRect = iframe ? iframe.getBoundingClientRect() : (video ? video.getBoundingClientRect() : null);

    return {
      hasContainer: !!playerContainer,
      containerWidth: cRect ? Math.round(cRect.width) : 0,
      containerHeight: cRect ? Math.round(cRect.height) : 0,
      aspectRatio: cRect ? (cRect.width / cRect.height).toFixed(2) : null,
      mediaType: iframe ? 'iframe' : (video ? 'video' : 'none'),
      mediaWidth: mediaRect ? Math.round(mediaRect.width) : 0,
      mediaHeight: mediaRect ? Math.round(mediaRect.height) : 0,
      breadcrumbText: breadcrumb ? breadcrumb.innerText : '',
      breadcrumbItems
    };
  });

  console.log('Metrics at /#/chapter-details/:id:', JSON.stringify(metrics1, null, 2));

  // Take screenshot
  await page.screenshot({ path: artifactScreenshot, fullPage: true });
  console.log(`Saved screenshot to: ${artifactScreenshot}`);

  // Test URL2
  console.log(`\nNavigating to: ${URL2}`);
  await page.goto(URL2, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  const metrics2 = await page.evaluate(() => {
    const playerContainer = document.querySelector('.video-player-container');
    const iframe = document.querySelector('.video-player-container iframe');
    const video = document.querySelector('.video-player-container video');
    const breadcrumb = document.querySelector('.breadcrumb');

    const cRect = playerContainer ? playerContainer.getBoundingClientRect() : null;
    const mediaRect = iframe ? iframe.getBoundingClientRect() : (video ? video.getBoundingClientRect() : null);

    return {
      hasContainer: !!playerContainer,
      containerWidth: cRect ? Math.round(cRect.width) : 0,
      containerHeight: cRect ? Math.round(cRect.height) : 0,
      aspectRatio: cRect ? (cRect.width / cRect.height).toFixed(2) : null,
      mediaType: iframe ? 'iframe' : (video ? 'video' : 'none'),
      mediaWidth: mediaRect ? Math.round(mediaRect.width) : 0,
      mediaHeight: mediaRect ? Math.round(mediaRect.height) : 0,
      breadcrumbText: breadcrumb ? breadcrumb.innerText : ''
    };
  });

  console.log('Metrics at /#/student/lesson/:id:', JSON.stringify(metrics2, null, 2));

  await browser.close();

  // Assertions
  const asserts = [
    { name: 'Container exists', pass: metrics1.hasContainer },
    { name: 'Player width is wide (>700px, not 100px)', pass: metrics1.containerWidth >= 700 },
    { name: 'Player aspect ratio ~16:9 (approx 1.78)', pass: Math.abs(parseFloat(metrics1.aspectRatio) - 1.78) < 0.2 },
    { name: 'Media element fills container width', pass: metrics1.mediaWidth >= metrics1.containerWidth - 5 },
    { name: 'Breadcrumb does NOT contain index-2.html', pass: !metrics1.breadcrumbText.includes('index-2.html') },
    { name: 'Student route container width wide (>600px with sidebar)', pass: metrics2.containerWidth >= 600 },
    { name: 'Zero critical JS errors', pass: consoleErrors.length === 0 }
  ];

  console.log('\n--- TEST RESULTS ---');
  let allPass = true;
  for (const a of asserts) {
    console.log(`${a.pass ? '✓ PASS' : '✗ FAIL'}: ${a.name}`);
    if (!a.pass) allPass = false;
  }

  if (!allPass) {
    process.exit(1);
  } else {
    console.log('\nALL VIDEO PLAYER CHECKS PASSED SUCCESSFULLY!');
  }
}

verifyVideoPlayer().catch(err => {
  console.error('Fatal error during verification:', err);
  process.exit(1);
});
