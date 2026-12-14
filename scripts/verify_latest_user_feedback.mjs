import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT_DIR = path.resolve('localhost_screenshots/latest_fixes_qa');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Test 1: Desktop Light Mode Hero & Shloka
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
    window.scrollTo(0, 0);
  });
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
  await new Promise(r => setTimeout(r, 1000));

  await page.screenshot({
    path: path.join(OUT_DIR, '01_desktop_hero_shloka_light.png'),
    captureBeyondViewport: false
  });

  // Switch to Notes Tab on Desktop
  await page.evaluate(() => {
    const tabs = document.querySelectorAll('.v3-stage-tab-btn');
    if (tabs[1]) tabs[1].click();
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({
    path: path.join(OUT_DIR, '02_desktop_notes_tab_download_btn.png'),
    captureBeyondViewport: false
  });

  // Switch to MCQ Drill Tab on Desktop & Click an Option
  await page.evaluate(() => {
    const tabs = document.querySelectorAll('.v3-stage-tab-btn');
    if (tabs[2]) tabs[2].click();
  });
  await new Promise(r => setTimeout(r, 600));
  // Click Option A (correct)
  await page.evaluate(() => {
    const opts = document.querySelectorAll('.v3-quiz-option-card');
    if (opts[0]) opts[0].click();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(OUT_DIR, '03_desktop_mcq_drill_validated.png'),
    captureBeyondViewport: false
  });

  // Test 2: Mobile Light Mode Hero, Shloka & Header
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({
    path: path.join(OUT_DIR, '04_mobile_hero_shloka_light.png'),
    captureBeyondViewport: false
  });

  // Mobile Notes Tab with Download Button (scrolled into view)
  await page.evaluate(() => {
    const stage = document.querySelector('.v3-player-stage-card');
    if (stage) stage.scrollIntoView({ behavior: 'instant' });
    const tabs = document.querySelectorAll('.v3-stage-tab-btn');
    if (tabs[1]) tabs[1].click();
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({
    path: path.join(OUT_DIR, '05_mobile_notes_tab_download.png'),
    captureBeyondViewport: false
  });

  // Mobile MCQ Drill Tab
  await page.evaluate(() => {
    const stage = document.querySelector('.v3-player-stage-card');
    if (stage) stage.scrollIntoView({ behavior: 'instant' });
    const tabs = document.querySelectorAll('.v3-stage-tab-btn');
    if (tabs[2]) tabs[2].click();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.evaluate(() => {
    const opts = document.querySelectorAll('.v3-quiz-option-card');
    if (opts[0]) opts[0].click();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({
    path: path.join(OUT_DIR, '06_mobile_mcq_drill_feedback.png'),
    captureBeyondViewport: false
  });

  // Test 3: Mobile Dark Mode Hero & Header
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
    window.scrollTo(0, 0);
  });
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({
    path: path.join(OUT_DIR, '07_mobile_hero_dark_white_btn.png'),
    captureBeyondViewport: false
  });

  // Test 4: Mobile Login Page (Complete Logo)
  await page.goto('http://127.0.0.1:5173/#/login', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({
    path: path.join(OUT_DIR, '08_mobile_login_complete_logo_dark.png'),
    captureBeyondViewport: false
  });

  // Light Mode Login Page
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({
    path: path.join(OUT_DIR, '09_mobile_login_complete_logo_light.png'),
    captureBeyondViewport: false
  });

  // Test 5: iPad Viewport (820x1180)
  await page.setViewport({ width: 820, height: 1180, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({
    path: path.join(OUT_DIR, '10_ipad_hero_shloka.png'),
    captureBeyondViewport: false
  });

  await browser.close();
  console.log('All QA screenshots captured in localhost_screenshots/latest_fixes_qa/');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});

