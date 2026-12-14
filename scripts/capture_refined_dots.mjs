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

  // 1. DARK MODE: Top (as shown in user's uploaded image)
  await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
    window.scrollTo(0, 0);
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  console.log('Capturing Refined Dots Dark Mode Top...');
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, 'refined_dots_top_dark.png'),
    captureBeyondViewport: false
  });

  // 2. DARK MODE: Scrolled
  console.log('Scrolling down in Dark Mode...');
  await page.evaluate(() => window.scrollTo(0, 600));
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, 'refined_dots_scrolled_dark.png'),
    captureBeyondViewport: false
  });

  // 3. LIGHT MODE: Top
  console.log('Capturing Refined Dots Light Mode Top...');
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
    window.scrollTo(0, 0);
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, 'refined_dots_top_light.png'),
    captureBeyondViewport: false
  });

  // 4. LIGHT MODE: Scrolled
  console.log('Scrolling down in Light Mode...');
  await page.evaluate(() => window.scrollTo(0, 600));
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, 'refined_dots_scrolled_light.png'),
    captureBeyondViewport: false
  });

  await browser.close();
  console.log('Screenshots captured successfully!');
}

run();

