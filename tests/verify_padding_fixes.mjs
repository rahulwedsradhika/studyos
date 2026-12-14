import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT_DIR = 'C:/Users/targe/.gemini/antigravity/brain/3ce3475c-58dc-4a06-8bc7-6c64935ae45b/padding_qa';
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

async function run() {
  console.log('Authenticating with backend...');
  const res = await fetch('http://127.0.0.1:3001/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@pratyakshayurveda.com', password: 'admin123' })
  });
  const data = await res.json();
  if (!data?.token) {
    throw new Error('Failed to get admin token: ' + JSON.stringify(data));
  }
  console.log('Got admin token for:', data.admin?.full_name);

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Set localStorage tokens
  await page.goto('http://127.0.0.1:5173/admin/login', { waitUntil: 'domcontentloaded' });
  await page.evaluate((tok, u) => {
    localStorage.setItem('ayur_admin_token', tok);
    localStorage.setItem('ayur_admin_user', JSON.stringify(u));
  }, data.token, data.admin);

  // 1. Capture Admin Overview (Desktop 1440x900)
  console.log('Capturing Admin Overview Desktop...');
  await page.goto('http://127.0.0.1:5173/admin', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(OUT_DIR, '01_admin_overview_desktop.png'), fullPage: true });

  // 2. Zoom into Membership Distribution Card
  const cards = await page.$$('.admin-card');
  console.log(`Found ${cards.length} cards on admin overview`);
  for (let i = 0; i < cards.length; i++) {
    const text = await page.evaluate(el => el.innerText, cards[i]);
    if (text.includes('Membership Distribution')) {
      await cards[i].screenshot({ path: path.join(OUT_DIR, '02_membership_distribution_card_fixed.png') });
      console.log('Captured Membership Distribution card screenshot!');
      break;
    }
  }

  // 3. Capture Payment Gateway Page
  console.log('Capturing Payment Gateway Page...');
  await page.goto('http://127.0.0.1:5173/admin/payments/gateway', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(OUT_DIR, '03_admin_payment_gateway_desktop.png'), fullPage: true });

  // 4. Capture Payment Settings Page
  console.log('Capturing Payment Settings Page...');
  await page.goto('http://127.0.0.1:5173/admin/settings/payment', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(OUT_DIR, '04_admin_payment_settings_desktop.png'), fullPage: true });

  // 5. Capture Membership Plans Page
  console.log('Capturing Membership Plans Page...');
  await page.goto('http://127.0.0.1:5173/admin/plans', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(OUT_DIR, '05_admin_membership_plans_desktop.png'), fullPage: true });

  // 6. Capture Student Directory Page
  console.log('Capturing Student Directory Page...');
  await page.goto('http://127.0.0.1:5173/admin/students', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(OUT_DIR, '06_admin_students_desktop.png'), fullPage: true });

  // 7. Mobile Viewport (390x844) on Overview
  console.log('Capturing Mobile Admin Overview...');
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:5173/admin', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(OUT_DIR, '07_admin_overview_mobile.png'), fullPage: true });

  await browser.close();
  console.log('All padding verification screenshots captured successfully!');
}

run().catch(err => {
  console.error('Test run failed:', err);
  process.exit(1);
});
