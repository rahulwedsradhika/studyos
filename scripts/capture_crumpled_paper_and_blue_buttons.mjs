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

  // 1. LIGHT MODE: Homepage Top
  console.log('Navigating to Homepage Light Mode...');
  await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
    window.scrollTo(0, 0);
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  console.log('Capturing Crumpled Paper Home Light Top...');
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '01_crumpled_paper_home_light.png'),
    captureBeyondViewport: false
  });

  // Verify button computed style
  const btnStyle = await page.evaluate(() => {
    const btn = document.querySelector('.v3-hero-actions .v3-btn-primary');
    const headerBtn = document.querySelector('.v3-header-actions .v3-btn-primary');
    return {
      heroBtnBg: btn ? window.getComputedStyle(btn).backgroundColor : null,
      headerBtnBg: headerBtn ? window.getComputedStyle(headerBtn).backgroundColor : null,
      hasDotsCanvas: !!document.querySelector('canvas')
    };
  });
  console.log('Button & Background Verification:', btnStyle);

  // 2. LIGHT MODE: Pricing Section
  console.log('Scrolling to Pricing Section...');
  await page.evaluate(() => {
    const el = document.getElementById('pricing');
    if (el) el.scrollIntoView({ behavior: 'instant' });
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '02_crumpled_paper_pricing_light.png'),
    captureBeyondViewport: false
  });

  // 3. LIGHT MODE: Footer
  console.log('Scrolling to Footer...');
  await page.evaluate(() => {
    const el = document.getElementById('footer');
    if (el) el.scrollIntoView({ behavior: 'instant' });
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '03_crumpled_paper_footer_light.png'),
    captureBeyondViewport: false
  });

  // 4. LIGHT MODE: Onboarding Page
  console.log('Navigating to Onboarding Light Mode...');
  await page.goto('http://127.0.0.1:5173/#/onboarding', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '04_crumpled_paper_onboarding_light.png'),
    captureBeyondViewport: false
  });

  // 5. DARK MODE: Homepage Top
  console.log('Switching to Dark Mode Homepage...');
  await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
    window.scrollTo(0, 0);
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '05_crumpled_paper_home_dark.png'),
    captureBeyondViewport: false
  });

  // 6. DARK MODE: Onboarding
  console.log('Navigating to Onboarding Dark Mode...');
  await page.goto('http://127.0.0.1:5173/#/onboarding', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '06_crumpled_paper_onboarding_dark.png'),
    captureBeyondViewport: false
  });

  await browser.close();
  console.log('QA run finished successfully!');
}

run();

