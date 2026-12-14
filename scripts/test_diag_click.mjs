import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT_DIR = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b\\razorpay_qa';

async function testDiag() {
  const adminRes = await fetch('http://localhost:3001/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@pratyakshayurveda.com', password: 'admin123' })
  });
  const adminJson = await adminRes.json();

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto('http://localhost:5173/admin/login', { waitUntil: 'domcontentloaded' });
  await page.evaluate((t) => {
    localStorage.setItem('ayur_admin_token', t);
    localStorage.setItem('pratyaksh_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  }, adminJson.token);

  await page.goto('http://localhost:5173/admin/payments/gateway', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1000));

  // Click 'Test Connection' button
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Test Connection')) {
      await b.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(OUT_DIR, '06_admin_diagnostic_active.png') });
  await browser.close();
  console.log('✓ Diagnostic screenshot captured successfully!');
}

testDiag().catch(console.error);

