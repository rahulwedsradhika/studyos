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

  // 1. LIGHT MODE: Top (Yellow Header)
  await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
    window.scrollTo(0, 0);
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  console.log('Capturing Yellow Header Light Mode Top...');
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '01_yellow_header_light_top.png'),
    captureBeyondViewport: false
  });

  // 2. LIGHT MODE: Scrolled (Yellow Header Morphing)
  console.log('Scrolling down in Light Mode...');
  await page.evaluate(() => window.scrollTo(0, 600));
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '02_yellow_header_light_scrolled.png'),
    captureBeyondViewport: false
  });

  // 3. LIGHT MODE: Scrolled to Deep Navy Blue Footer
  console.log('Scrolling to Footer in Light Mode...');
  await page.evaluate(() => {
    const footer = document.querySelector('.v3-footer');
    if (footer) footer.scrollIntoView({ behavior: 'instant' });
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '03_navy_footer_light.png'),
    captureBeyondViewport: false
  });

  // 4. DARK MODE: Top (Alternative Amber-Gold Header)
  console.log('Switching to Dark Mode...');
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
    window.scrollTo(0, 0);
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  console.log('Capturing Dark Mode Alternative Header Top...');
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '04_dark_header_amber_top.png'),
    captureBeyondViewport: false
  });

  // 5. DARK MODE: Scrolled
  console.log('Scrolling down in Dark Mode...');
  await page.evaluate(() => window.scrollTo(0, 600));
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '05_dark_header_amber_scrolled.png'),
    captureBeyondViewport: false
  });

  // 6. DARK MODE: Footer (Midnight Obsidian Navy Alternative)
  console.log('Scrolling to Footer in Dark Mode...');
  await page.evaluate(() => {
    const footer = document.querySelector('.v3-footer');
    if (footer) footer.scrollIntoView({ behavior: 'instant' });
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '06_obsidian_footer_dark.png'),
    captureBeyondViewport: false
  });

  await browser.close();
  console.log('QA captures completed successfully!');
}

run();

