import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b\\email_qa';

import fs from 'fs';
if (!fs.existsSync(ARTIFACT_DIR)) {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
}

async function run() {
  console.log('Launching Chrome for Email Center QA Screenshots...');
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

  // Navigate to Email Center
  console.log('Navigating to /admin/email...');
  await page.goto('http://localhost:5173/#/admin/email', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // 1. Desktop Light Mode Overview
  console.log('Capturing Desktop Overview (Light Mode)...');
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '01_desktop_email_overview_light.png') });
  console.log('Saved 01_desktop_email_overview_light.png');

  // 2. Desktop Dark Mode Overview
  console.log('Capturing Desktop Overview (Dark Mode)...');
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '02_desktop_email_overview_dark.png') });
  console.log('Saved 02_desktop_email_overview_dark.png');

  // 3. Compose View
  console.log('Capturing Compose View...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.admin-email-nav-item, button'));
    const composeBtn = btns.find(b => b.textContent.includes('Compose Email'));
    if (composeBtn) composeBtn.click();
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '03_desktop_email_compose.png') });
  console.log('Saved 03_desktop_email_compose.png');

  // 4. Templates View
  console.log('Capturing Email Templates View...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.admin-email-nav-item'));
    const tplBtn = btns.find(b => b.textContent.includes('Email Templates'));
    if (tplBtn) tplBtn.click();
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '04_desktop_email_templates.png') });
  console.log('Saved 04_desktop_email_templates.png');

  // 5. SMTP Settings View
  console.log('Capturing SMTP Settings View...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.admin-email-nav-item'));
    const smtpBtn = btns.find(b => b.textContent.includes('SMTP Settings'));
    if (smtpBtn) smtpBtn.click();
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '05_desktop_smtp_settings.png') });
  console.log('Saved 05_desktop_smtp_settings.png');

  // 6. Send Test Email Modal Open
  console.log('Capturing Send Test Email Modal...');
  await page.evaluate(() => {
    const testBtns = Array.from(document.querySelectorAll('button'));
    const btn = testBtns.find(b => b.textContent.includes('Send Test Email'));
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '06_desktop_send_test_modal.png') });
  console.log('Saved 06_desktop_send_test_modal.png');

  // Close modal
  await page.evaluate(() => {
    const closeBtn = document.querySelector('.admin-modal-dialog button.admin-btn-secondary');
    if (closeBtn) closeBtn.click();
  });
  await new Promise(r => setTimeout(r, 400));

  // 7. iPad Viewport (820x1180)
  console.log('Capturing iPad Tablet Viewport...');
  await page.setViewport({ width: 820, height: 1180 });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '07_ipad_email_center.png') });
  console.log('Saved 07_ipad_email_center.png');

  // 8. Mobile Viewport (390x844)
  console.log('Capturing Mobile Viewport...');
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '08_mobile_email_center.png') });
  console.log('Saved 08_mobile_email_center.png');

  await browser.close();
  console.log('=== All Email Center QA Screenshots Captured Successfully! ===');
}

run().catch(console.error);
