import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'screenshots_comparison';
fs.mkdirSync(outDir, { recursive: true });

const viewports = [
  { name: '1440_desktop', width: 1440, height: 900 },
  { name: '1024_laptop', width: 1024, height: 768 },
  { name: '768_tablet', width: 768, height: 1024 },
  { name: '390_mobile', width: 390, height: 844 },
  { name: '360_mobile', width: 360, height: 800 }
];

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  for (const vp of viewports) {
    console.log(`Capturing viewport: ${vp.name} (${vp.width}x${vp.height})...`);
    await page.setViewport({ width: vp.width, height: vp.height });
    
    // 1. Localhost Homepage
    await page.goto('http://localhost:3001/', { waitUntil: 'networkidle2', timeout: 15000 });
    await page.screenshot({ path: path.join(outDir, `localhost_home_${vp.name}.png`), fullPage: false });

    // 2. Localhost Student Dashboard
    await page.goto('http://localhost:3001/dashboard', { waitUntil: 'networkidle2', timeout: 15000 });
    await page.screenshot({ path: path.join(outDir, `localhost_dashboard_${vp.name}.png`), fullPage: false });
  }

  // Also capture Exam Mode and Lesson View in Desktop
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3001/exam-mode/mock_test_1', { waitUntil: 'networkidle2', timeout: 15000 });
  await page.screenshot({ path: path.join(outDir, `localhost_exam_mode_desktop.png`), fullPage: false });

  await page.goto('http://localhost:3001/chapter-details/chap_sutra', { waitUntil: 'networkidle2', timeout: 15000 });
  await page.screenshot({ path: path.join(outDir, `localhost_lesson_player_desktop.png`), fullPage: false });

  await browser.close();
  console.log('All responsive screenshots captured successfully!');
}

capture().catch(console.error);

