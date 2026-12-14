import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve('localhost_screenshots/embedded_universal');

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

async function verifyEmbeddedUniversal() {
  console.log('🎬 Testing Embedded Video Player on Restricted 127.0.0.1 with referrerPolicy="no-referrer"...\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    const failedResponses = [];
    page.on('response', res => {
      if (res.status() === 403) {
        failedResponses.push({ status: res.status(), url: res.url() });
      }
    });

    console.log('Navigating to http://127.0.0.1:5173/#/student/chapter-details/6a3d2ef413a04e45e2732c6a...');
    await page.goto('http://127.0.0.1:5173/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { 
      waitUntil: 'networkidle2' 
    });
    await page.waitForSelector('.video-player-container', { timeout: 15000 });
    await new Promise(r => setTimeout(r, 2000));

    // Print container content
    const containerHtml = await page.$eval('.video-player-container', el => el.innerHTML);
    console.log('Container innerHTML snippet:', containerHtml.slice(0, 400));

    // Verify embedded iframe is rendered
    const iframeEl = await page.$('.video-player-container iframe');
    assert(!!iframeEl, 'Embedded iframe rendered inside classroom on 127.0.0.1');

    const referrerPolicy = await page.evaluate(el => el.getAttribute('referrerpolicy') || el.referrerPolicy, iframeEl);
    console.log('Iframe referrerPolicy:', referrerPolicy);
    assert(referrerPolicy === 'no-referrer', `Iframe has referrerPolicy="no-referrer" (computed: ${referrerPolicy})`);

    // Verify iframe inner content
    const iframe = page.frames().find(f => f.url().includes('iframe.mediadelivery.net'));
    assert(!!iframe, 'Bunny iframe content frame loaded');

    const iframeTitle = await iframe.title();
    console.log('Iframe Title:', iframeTitle);
    assert(!iframeTitle.includes('403') && !iframeTitle.includes('Forbidden'), `No 403 title: "${iframeTitle}"`);

    await new Promise(r => setTimeout(r, 3000));
    const iframeHtml = await iframe.content();
    console.log('Iframe HTML length:', iframeHtml.length);
    assert(!iframeHtml.includes('<title> 403 </title>') && !iframeHtml.includes('Access Denied'), 'Zero 403 / Forbidden in player frame');
    assert(iframeHtml.includes('playlist.m3u8') || iframeHtml.includes('bunny-stream-video') || iframeHtml.includes('media-controller') || iframeHtml.includes('plyr'), 'Active video stream elements loaded');

    // Assert zero 403 network responses
    console.log('403 Network errors count:', failedResponses.length);
    assert(failedResponses.length === 0, 'Zero 403 network responses throughout entire session');

    await page.screenshot({ path: path.join(outDir, '01_embedded_player_on_127_0_0_1_working.png') });
    console.log('📸 Saved 01_embedded_player_on_127_0_0_1_working.png');

    console.log('\n🎉 EMBEDDED VIDEO UNIVERSAL PLAYBACK ON 127.0.0.1 VERIFIED WITH 100% SUCCESS!\n');
  } finally {
    await browser.close();
  }
}

verifyEmbeddedUniversal().catch(err => {
  console.error('\n❌ VERIFICATION RUN FAILED:', err);
  process.exit(1);
});
