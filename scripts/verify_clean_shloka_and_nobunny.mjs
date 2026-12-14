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

  // 1. Desktop Light Mode (1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1200));

  // Verify that NO element on the page contains "Bunny" in its visible text
  const bunnyMentions = await page.evaluate(() => {
    const textNodes = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let n;
    while (n = walk.nextNode()) {
      if (n.nodeValue && /bunny/i.test(n.nodeValue)) {
        textNodes.push({ text: n.nodeValue.trim(), parent: n.parentElement.tagName, class: n.parentElement.className });
      }
    }
    return textNodes;
  });
  console.log('Bunny Text Mentions Count on Page:', bunnyMentions.length);
  if (bunnyMentions.length > 0) {
    console.warn('Found bunny mentions:', bunnyMentions);
  }

  // Screenshot 1: Desktop Hero with BIG Animated Shloka (No text beneath, no badge)
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '01_desktop_big_shloka_clean_hero.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 01_desktop_big_shloka_clean_hero.png');

  // Screenshot 2: Desktop Video Player (Encrypted Stream / Live HD 1080p / Direct Player)
  await page.evaluate(() => {
    document.querySelector('.v3-player-stage-card').scrollIntoView({ block: 'center' });
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '02_desktop_video_player_clean.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 02_desktop_video_player_clean.png');

  // Screenshot 3: Desktop Memberships (NO "MEMBERSHIP OPTIONS" badge)
  await page.evaluate(() => {
    document.getElementById('pricing').scrollIntoView({ block: 'start' });
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '03_desktop_memberships_no_badge.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 03_desktop_memberships_no_badge.png');

  // Screenshot 4: Desktop Platform Section (NO "PEDAGOGICAL EXCELLENCE" badge)
  await page.evaluate(() => {
    document.getElementById('pillars').scrollIntoView({ block: 'start' });
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '04_desktop_platform_no_badge.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 04_desktop_platform_no_badge.png');

  // 2. Mobile Light Mode (390x844)
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 600));

  // Screenshot 5: Mobile Hero with BIG Shloka
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '05_mobile_big_shloka_hero.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 05_mobile_big_shloka_hero.png');

  // 3. Desktop Dark Mode (1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
    window.scrollTo(0, 0);
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1200));

  // Screenshot 6: Desktop Dark Hero with Radiant Gold Shloka
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '06_desktop_dark_big_shloka.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 06_desktop_dark_big_shloka.png');

  await browser.close();
  console.log('All verification checks complete!');
}

run().catch(err => {
  console.error('Error during verification:', err);
  process.exit(1);
});

