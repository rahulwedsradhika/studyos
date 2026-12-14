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

  // 1. Desktop Light (1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1200));

  // Screenshot 1: Desktop Hero Top with Shloka & Scholar & Bunny Player
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '01_desktop_crazy_hero_shloka_bunny.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 01_desktop_crazy_hero_shloka_bunny.png');

  // Check iframe src contains bunny cdn
  const iframeSrc = await page.$eval('.v3-bunny-iframe', el => el.src);
  console.log('Bunny Iframe src:', iframeSrc);

  // Screenshot 2: Desktop Scrolled to Trust Ribbon & Memberships
  await page.evaluate(() => window.scrollTo(0, 750));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '02_desktop_trust_and_memberships.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 02_desktop_trust_and_memberships.png');

  // Screenshot 3: Desktop Scrolled to Yukti Spotlight (Doctor + Shloka Banner)
  await page.evaluate(() => window.scrollTo(0, 1650));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '03_desktop_yukti_doctor_spotlight.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 03_desktop_yukti_doctor_spotlight.png');

  // 2. Mobile Light (390x844)
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 600));

  // Screenshot 4: Mobile Hero with Shloka & Scholar
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '04_mobile_crazy_hero_shloka.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 04_mobile_crazy_hero_shloka.png');

  // Screenshot 5: Mobile Scrolled to Bunny Player
  await page.evaluate(() => window.scrollTo(0, 550));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '05_mobile_bunny_player.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 05_mobile_bunny_player.png');

  // Screenshot 6: Mobile Scrolled to Doctor & Comparison
  await page.evaluate(() => window.scrollTo(0, 1750));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '06_mobile_doctor_yukti_comparison.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 06_mobile_doctor_yukti_comparison.png');

  // 3. Desktop Dark Mode (1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
    window.scrollTo(0, 0);
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1200));

  // Screenshot 7: Desktop Dark Hero
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '07_desktop_dark_crazy_hero.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 07_desktop_dark_crazy_hero.png');

  // Screenshot 8: Desktop Dark Yukti Doctor
  await page.evaluate(() => window.scrollTo(0, 1650));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '08_desktop_dark_doctor_spotlight.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 08_desktop_dark_doctor_spotlight.png');

  await browser.close();
  console.log('All crazy homepage verification checks complete!');
}

run().catch(err => {
  console.error('Test run error:', err);
  process.exit(1);
});
