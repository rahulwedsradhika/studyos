import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.resolve('localhost_screenshots/v3_floating_header_qa');
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function run() {
  console.log('Launching browser with Chrome:', CHROME_PATH);
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

  try {
    console.log('Navigating to http://127.0.0.1:5173/#/ ...');
    await page.goto('http://127.0.0.1:5173/#/', { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1500));

    // 1. Initial State Screenshot (Light mode)
    console.log('Capturing Initial Top Header (Light Mode)...');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '01_floating_header_top_light.png'),
      clip: { x: 0, y: 0, width: 1440, height: 600 }
    });

    // Verify Header Properties at Top
    const headerInfoTop = await page.evaluate(() => {
      const wrapper = document.querySelector('.v3-header-wrapper');
      const pill = document.querySelector('.v3-header-pill');
      const wrapperStyle = window.getComputedStyle(wrapper);
      const pillStyle = window.getComputedStyle(pill);
      const pillRect = pill.getBoundingClientRect();
      return {
        position: wrapperStyle.position,
        top: wrapperStyle.top,
        zIndex: wrapperStyle.zIndex,
        pillHeight: pillRect.height,
        pillWidth: pillRect.width,
        isScrolled: pill.classList.contains('is-scrolled')
      };
    });
    console.log('Header Top Info:', JSON.stringify(headerInfoTop, null, 2));

    // 2. Scroll down 600px to test floating sticky behavior
    console.log('Scrolling down 600px...');
    await page.evaluate(() => window.scrollTo(0, 600));
    await new Promise(r => setTimeout(r, 1200));

    console.log('Capturing Scrolled Floating Header (Light Mode)...');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '02_floating_header_scrolled_light.png'),
      clip: { x: 0, y: 0, width: 1440, height: 600 }
    });

    const headerInfoScrolled = await page.evaluate(() => {
      const wrapper = document.querySelector('.v3-header-wrapper');
      const pill = document.querySelector('.v3-header-pill');
      const wrapperStyle = window.getComputedStyle(wrapper);
      const pillRect = pill.getBoundingClientRect();
      return {
        position: wrapperStyle.position,
        top: wrapperStyle.top,
        scrollY: window.scrollY,
        pillTopInViewport: pillRect.top,
        pillHeight: pillRect.height,
        pillWidth: pillRect.width,
        isScrolled: pill.classList.contains('is-scrolled')
      };
    });
    console.log('Header Scrolled Info:', JSON.stringify(headerInfoScrolled, null, 2));

    // 3. Move mouse to trigger dot paper mesh deformation & capture close-up
    console.log('Moving mouse across mesh canvas...');
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise(r => setTimeout(r, 600));

    await page.mouse.move(500, 350);
    await page.mouse.move(520, 360);
    await page.mouse.move(560, 380);
    await new Promise(r => setTimeout(r, 600));

    console.log('Capturing Dot Paper Mesh Texture (Light Mode)...');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '03_dense_dots_light_interactive.png'),
      clip: { x: 200, y: 100, width: 1040, height: 600 }
    });

    // 4. Switch to Dark Mode
    console.log('Switching to Dark Mode via Theme Toggle...');
    await page.click('.v3-theme-btn');
    await new Promise(r => setTimeout(r, 1000));

    console.log('Capturing Floating Header (Dark Mode)...');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '04_floating_header_top_dark.png'),
      clip: { x: 0, y: 0, width: 1440, height: 600 }
    });

    // Scroll down in dark mode
    await page.evaluate(() => window.scrollTo(0, 500));
    await new Promise(r => setTimeout(r, 800));

    console.log('Capturing Scrolled Floating Header (Dark Mode)...');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '05_floating_header_scrolled_dark.png'),
      clip: { x: 0, y: 0, width: 1440, height: 600 }
    });

    // 5. Navigate to Onboarding & Login to verify dot mesh presence across all pages
    console.log('Navigating to /onboarding ...');
    await page.goto('http://127.0.0.1:5173/#/onboarding', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1200));

    console.log('Capturing Onboarding with Dense Dots (Dark Mode)...');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '06_onboarding_dense_dots_dark.png'),
      clip: { x: 0, y: 0, width: 1440, height: 750 }
    });

    console.log('All QA tests completed successfully!');
  } catch (err) {
    console.error('Error during QA execution:', err);
  } finally {
    await browser.close();
  }
}

run();
