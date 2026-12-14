import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b';
const OUT_DIR = path.join(ARTIFACT_DIR, 'razorpay_qa');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

async function capture() {
  console.log('--- LAUNCHING QA BROWSER FOR REFINED RAZORPAY AUDIT ---');

  // 1. Get real admin token from backend
  const adminRes = await fetch('http://localhost:3001/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@pratyakshayurveda.com', password: 'admin123' })
  });
  const adminJson = await adminRes.json();
  const adminToken = adminJson.token;
  console.log('   ✓ Admin token obtained:', adminToken.slice(0, 20) + '...');

  // 2. Get real student token from backend
  const stuRes = await fetch('http://localhost:3001/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'scholar@pratyakshayurveda.com', password: 'password123' })
  });
  const stuJson = await stuRes.json();
  const stuToken = stuJson.token;
  console.log('   ✓ Student token obtained:', stuToken.slice(0, 20) + '...');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Test 1: Admin Payment Gateway on Desktop (Light Mode)
  console.log('1. Capturing Admin Payment Gateway on Desktop (1440x900)...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/admin/login', { waitUntil: 'domcontentloaded' });
  await page.evaluate((t) => {
    localStorage.setItem('ayur_admin_token', t);
    localStorage.setItem('pratyaksh_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  }, adminToken);

  await page.goto('http://localhost:5173/admin/payments/gateway', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(OUT_DIR, '01_admin_payment_gateway_desktop.png'), fullPage: false });
  console.log('   ✓ Saved 01_admin_payment_gateway_desktop.png');

  // Test 2: Admin Payment Gateway on Mobile (390x844)
  console.log('2. Capturing Admin Payment Gateway on Mobile (390x844)...');
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:5173/admin/payments/gateway', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(OUT_DIR, '02_admin_payment_gateway_mobile.png'), fullPage: false });
  console.log('   ✓ Saved 02_admin_payment_gateway_mobile.png');

  // Test 3: Admin Payment Reconciliation (Cleaned up)
  console.log('3. Capturing Cleaned Reconciliation Center on Desktop...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/admin/payments/reconciliation', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(OUT_DIR, '03_admin_reconciliation_clean_desktop.png'), fullPage: false });
  console.log('   ✓ Saved 03_admin_reconciliation_clean_desktop.png');

  // Test 4: Student Onboarding Payment Step (Razorpay Gateway)
  console.log('4. Capturing Student Onboarding Step 4 on Desktop...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/onboarding?step=1', { waitUntil: 'domcontentloaded' });
  await page.evaluate((t) => {
    localStorage.setItem('ayur_auth_token', t);
    localStorage.setItem('pratyaksh_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  }, stuToken);

  await page.goto('http://localhost:5173/onboarding?step=4', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(OUT_DIR, '04_student_onboarding_razorpay_desktop.png'), fullPage: false });
  console.log('   ✓ Saved 04_student_onboarding_razorpay_desktop.png');

  // Test 5: Student Onboarding Payment Step on Mobile (390x844)
  console.log('5. Capturing Student Onboarding Step 4 on Mobile...');
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:5173/onboarding?step=4', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(OUT_DIR, '05_student_onboarding_razorpay_mobile.png'), fullPage: false });
  console.log('   ✓ Saved 05_student_onboarding_razorpay_mobile.png');

  await browser.close();
  console.log('--- ALL REFINED QA SCREENSHOTS CAPTURED SUCCESSFULLY ---');
}

capture().catch(err => {
  console.error('QA capture error:', err);
  process.exit(1);
});
