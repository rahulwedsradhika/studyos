import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.resolve('localhost_screenshots/v3_floating_header_qa');

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

  // 1. LIGHT MODE: Top
  await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  console.log('Capturing Light Mode Top...');
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '01_final_header_top_light.png'),
    captureBeyondViewport: false
  });

  // 2. LIGHT MODE: Scrolled 700px
  console.log('Scrolling down 700px in Light Mode...');
  await page.evaluate(() => window.scrollTo(0, 700));
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '02_final_header_scrolled_light.png'),
    captureBeyondViewport: false
  });

  // 3. DARK MODE: Top
  console.log('Switching to Dark Mode Top...');
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
    window.scrollTo(0, 0);
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  console.log('Capturing Dark Mode Top...');
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '03_final_header_top_dark.png'),
    captureBeyondViewport: false
  });

  // 4. DARK MODE: Scrolled 700px
  console.log('Scrolling down 700px in Dark Mode...');
  await page.evaluate(() => window.scrollTo(0, 700));
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '04_final_header_scrolled_dark.png'),
    captureBeyondViewport: false
  });

  // 5. Onboarding Page (Dense Dots verification)
  console.log('Navigating to Onboarding...');
  await page.goto('http://127.0.0.1:5173/#/onboarding', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1400));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '05_final_onboarding_dense_dots_dark.png'),
    captureBeyondViewport: false
  });

  // 6. Onboarding in Light Mode
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1400));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '06_final_onboarding_dense_dots_light.png'),
    captureBeyondViewport: false
  });

  await browser.close();
  console.log('Done capturing all views!');
}

run();
