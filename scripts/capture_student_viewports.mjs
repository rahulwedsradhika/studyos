import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'reference/original-student-dashboard/viewports';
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
    console.log(`Capturing Student Dashboard on ${vp.name}...`);
    await page.setViewport({ width: vp.width, height: vp.height, isMobile: vp.width < 500 });
    await page.goto('http://localhost:3001/#/student', { waitUntil: 'networkidle2', timeout: 15000 });
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: path.join(outDir, `student_dashboard_${vp.name}.png`), fullPage: false });
  }

  await browser.close();
  console.log('All student dashboard viewport screenshots captured!');
}

capture().catch(console.error);

