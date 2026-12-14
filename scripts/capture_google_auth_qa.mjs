import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b\\google_qa';

if (!fs.existsSync(ARTIFACT_DIR)) {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
}

async function run() {
  console.log('Launching Chrome for Google Login QA Screenshots...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // 1. Log in through UI
  console.log('Navigating to Admin Login page...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/#/admin/login', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  // Click Quick Fill "Super Admin" button
  console.log('Clicking Quick Evaluation Credentials...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const superBtn = btns.find(b => b.textContent.includes('Super Admin'));
    if (superBtn) superBtn.click();
  });
  await new Promise(r => setTimeout(r, 400));

  // Click "Enter Administration"
  await page.evaluate(() => {
    const submitBtn = document.querySelector('button[type="submit"]') || Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Enter Administration'));
    if (submitBtn) submitBtn.click();
  });
  await new Promise(r => setTimeout(r, 1200));

  // Navigate to Google Login Settings
  console.log('Navigating to /admin/auth/google...');
  await page.goto('http://localhost:5173/#/admin/auth/google', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // 1. Desktop Google Login Settings
  console.log('Capturing Desktop Google Login Settings...');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '01_desktop_google_settings.png'), fullPage: false });

  // 2. Click Activity Logs Tab
  console.log('Navigating to Activity Logs Tab...');
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('button'));
    const tab = tabs.find(b => b.textContent.includes('Login Activity Logs'));
    if (tab) tab.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '02_desktop_activity_logs.png'), fullPage: false });

  // 3. Click Security & Sessions Tab
  console.log('Navigating to Security & Sessions Tab...');
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('button'));
    const tab = tabs.find(b => b.textContent.includes('Security & Sessions'));
    if (tab) tab.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '03_desktop_security_settings.png'), fullPage: false });

  // Switch back to Google Tab
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('button'));
    const tab = tabs.find(b => b.textContent.includes('Google Login (GIS)'));
    if (tab) tab.click();
  });
  await new Promise(r => setTimeout(r, 500));

  // 4. iPad Tablet Viewport
  console.log('Capturing iPad Viewport (768x1024)...');
  await page.setViewport({ width: 768, height: 1024 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '04_ipad_google_settings.png'), fullPage: false });

  // 5. Mobile Viewport
  console.log('Capturing Mobile Viewport (375x812)...');
  await page.setViewport({ width: 375, height: 812 });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '05_mobile_google_settings.png'), fullPage: false });

  // 6. Student Login Page with Google Button
  console.log('Capturing Student Login Page with Google Button...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/#/login', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '06_student_login_with_google.png'), fullPage: false });

  await browser.close();
  console.log('=== All Google Auth QA Screenshots Captured Successfully! ===');
}

run().catch(err => {
  console.error('QA Script Error:', err);
  process.exit(1);
});

