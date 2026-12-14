import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/targe/.gemini/antigravity/brain/3ce3475c-58dc-4a06-8bc7-6c64935ae45b';

async function captureScreenshots() {
  console.log('Launching Chrome via puppeteer-core...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 900 });

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });

  // 1. Capture Login Page
  console.log('Navigating to http://localhost:3001/#/login ...');
  await page.goto('http://localhost:3001/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'final_login_page_verified.png'), fullPage: false });
  console.log('Saved final_login_page_verified.png');

  // 2. Admin Login & Payment Gateway Page
  console.log('Navigating to http://localhost:3001/#/admin/login ...');
  await page.goto('http://localhost:3001/#/admin/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  
  // Click the submit button 'Enter Administration'
  const submitBtn = await page.$('button[type="submit"]');
  if (submitBtn) {
    await submitBtn.click();
  }
  await new Promise(r => setTimeout(r, 2000));

  console.log('Navigating to http://localhost:3001/#/admin/payments/gateway ...');
  await page.goto('http://localhost:3001/#/admin/payments/gateway', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'final_admin_payment_gateway.png'), fullPage: false });
  console.log('Saved final_admin_payment_gateway.png');

  // 3. Admin Reports & Ledger Page
  console.log('Navigating to http://localhost:3001/#/admin/reports ...');
  await page.goto('http://localhost:3001/#/admin/reports', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'final_admin_reports_ledger.png'), fullPage: false });
  console.log('Saved final_admin_reports_ledger.png');

  await browser.close();
  console.log('All screenshots captured successfully.');
}

captureScreenshots().catch(err => {
  console.error('Puppeteer capture error:', err);
  process.exit(1);
});
