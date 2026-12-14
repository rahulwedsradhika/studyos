import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const filePath = 'file:///' + path.resolve('reference/original-student-dashboard/preview_student_dashboard.html').replace(/\\/g, '/');
const outDir = 'reference/original-student-dashboard';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  
  // 1. Desktop
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(filePath, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(outDir, 'student_dashboard_desktop_reference.png'), fullPage: false });

  // 2. Mobile
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.reload({ waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(outDir, 'student_dashboard_mobile_reference.png'), fullPage: false });

  await browser.close();
  console.log('Reference screenshots captured!');
}

capture().catch(console.error);

