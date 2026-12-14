import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1000));

  // Scroll directly into #pillars
  await page.evaluate(() => {
    document.querySelector('.v3-yukti-showcase-card').scrollIntoView({ block: 'center' });
  });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '09_desktop_doctor_yukti_spotlight.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 09_desktop_doctor_yukti_spotlight.png');

  // Mobile view of doctor & comparison
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.evaluate(() => {
    document.querySelector('.v3-yukti-showcase-card').scrollIntoView({ block: 'start' });
  });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '10_mobile_doctor_yukti_spotlight.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 10_mobile_doctor_yukti_spotlight.png');

  // Also full Bunny video screenshot with playback controls
  await page.evaluate(() => {
    document.querySelector('.v3-bunny-player-container').scrollIntoView({ block: 'center' });
  });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '11_mobile_bunny_video_playing.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 11_mobile_bunny_video_playing.png');

  await browser.close();
}

run().catch(console.error);

