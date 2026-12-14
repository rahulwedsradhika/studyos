import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = 'redesign_qa_screenshots';
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function runQA() {
  console.log('🚀 Starting Comprehensive Admin Panel Redesign QA Test Suite...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Helper for delays
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  try {
    // 1. Desktop 1920x1080 - Admin Login Page
    console.log('📸 1. Capturing Admin Login at 1920x1080...');
    await page.setViewport({ width: 1920, height: 1080 });
    await page.goto('http://localhost:5173/#/admin/login', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.evaluate(() => {
      localStorage.setItem('theme', 'light');
      document.documentElement.setAttribute('data-theme', 'light');
    });
    await sleep(1000);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_desktop_admin_login.png'), fullPage: true });

    // Perform Login
    console.log('🔑 Performing Administrator Login (admin@pratyakshayurveda.com)...');
    await page.evaluate(() => {
      localStorage.setItem('theme', 'light');
      document.documentElement.setAttribute('data-theme', 'light');
      const emailInput = document.querySelector('input[type="email"]');
      const passInput = document.querySelector('input[type="password"]');
      if (emailInput) {
        emailInput.value = 'admin@pratyakshayurveda.com';
        emailInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (passInput) {
        passInput.value = 'admin123';
        passInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await sleep(300);
    await page.click('button[type="submit"]');
    await sleep(2000);

    // Ensure light theme active
    await page.evaluate(() => {
      localStorage.setItem('theme', 'light');
      document.documentElement.setAttribute('data-theme', 'light');
    });

    // 2. Desktop 1920x1080 - Admin Dashboard Overview (Light Mode)
    console.log('📸 2. Capturing Admin Dashboard Overview (Light Mode)...');
    await page.goto('http://localhost:5173/#/admin', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.evaluate(() => {
      localStorage.setItem('theme', 'light');
      document.documentElement.setAttribute('data-theme', 'light');
    });
    await sleep(1500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_desktop_dashboard_overview_light.png'), fullPage: true });

    // Test Dark Mode Toggle
    console.log('🌓 Testing Dark Mode Toggle on Dashboard...');
    const themeBtn = await page.$('button[title*="Switch to"]');
    if (themeBtn) {
      await themeBtn.click();
      await sleep(800);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02b_desktop_dashboard_overview_dark.png'), fullPage: true });
      // Switch back to light mode as canonical
      await themeBtn.click();
      await sleep(800);
      await page.evaluate(() => {
        localStorage.setItem('theme', 'light');
        document.documentElement.setAttribute('data-theme', 'light');
      });
    }

    // 3. Desktop 1920x1080 - Student Directory
    console.log('📸 3. Capturing Student Directory...');
    await page.goto('http://localhost:5173/#/admin/students', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_desktop_student_directory.png'), fullPage: true });

    // Test Open Add Student Modal
    console.log('📝 Testing "Manually Add Student" modal...');
    const addBtn = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(el => el.textContent.includes('Manually Add Student'));
      if (b) { b.click(); return true; }
      return false;
    });
    if (addBtn) {
      await sleep(600);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03b_desktop_add_student_modal.png') });
      // Close modal
      const closeBtn = await page.$('.admin-modal-header button');
      if (closeBtn) await closeBtn.click();
      await sleep(400);
    }

    // 4. Desktop 1920x1080 - Membership Plans
    console.log('📸 4. Capturing Membership Plans & Coupons...');
    await page.goto('http://localhost:5173/#/admin/plans', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_desktop_membership_plans.png'), fullPage: true });

    // Switch to Coupons Tab
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(el => el.textContent.includes('Discount & Scholarship Coupons'));
      if (b) b.click();
    });
    await sleep(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04b_desktop_coupons_tab.png'), fullPage: true });

    // 5. Desktop 1920x1080 - Payment Settings
    console.log('📸 5. Capturing Payment Settings & Dynamic QR Simulator...');
    await page.goto('http://localhost:5173/#/admin/payments/settings', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_desktop_payment_settings.png'), fullPage: true });

    // 6. Desktop 1920x1080 - Reconciliation Center
    console.log('📸 6. Capturing Payment Reconciliation Center...');
    await page.goto('http://localhost:5173/#/admin/payments/reconciliation', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_desktop_payment_reconciliation.png'), fullPage: true });

    // 7. Desktop 1920x1080 - Bank Email Monitor
    console.log('📸 7. Capturing Bank Email Monitor...');
    await page.goto('http://localhost:5173/#/admin/integrations/bank-email', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_desktop_bank_email_monitor.png'), fullPage: true });

    // 8. Desktop 1920x1080 - Supabase Hub Diagnostics
    console.log('📸 8. Capturing Supabase Diagnostics...');
    await page.goto('http://localhost:5173/#/admin/integrations/supabase', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_desktop_supabase_diagnostics.png'), fullPage: true });

    // 9. Desktop 1920x1080 - Reports & Ledgers
    console.log('📸 9. Capturing Reports & Audited Ledgers...');
    await page.goto('http://localhost:5173/#/admin/reports', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '09_desktop_reports_and_ledgers.png'), fullPage: true });

    // 10. Tablet Landscape 1024x768 - Dashboard & Students
    console.log('📸 10. Capturing Tablet Landscape 1024x768...');
    await page.setViewport({ width: 1024, height: 768 });
    await page.goto('http://localhost:5173/#/admin', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1000);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '10_tablet_landscape_dashboard.png') });

    // 11. Tablet Portrait 768x1024 - Dashboard & Students
    console.log('📸 11. Capturing Tablet Portrait 768x1024...');
    await page.setViewport({ width: 768, height: 1024 });
    await page.goto('http://localhost:5173/#/admin', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1000);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '11_tablet_portrait_dashboard.png') });

    await page.goto('http://localhost:5173/#/admin/students', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1000);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '11b_tablet_portrait_students.png') });

    // 12. Mobile 390x844 - Dashboard & Mobile Drawer
    console.log('📸 12. Capturing Mobile 390x844...');
    await page.setViewport({ width: 390, height: 844 });
    await page.goto('http://localhost:5173/#/admin', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1000);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '12_mobile_dashboard.png') });

    // Open Mobile Drawer
    console.log('📱 Opening Mobile Drawer...');
    const hamburger = await page.$('.admin-topbar-left button');
    if (hamburger) {
      await hamburger.click();
      await sleep(600);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '12b_mobile_drawer_open.png') });
    }

    // 13. Mobile 375x812 - Students Directory
    console.log('📸 13. Capturing Small Mobile 375x812 Students Directory...');
    await page.setViewport({ width: 375, height: 812 });
    await page.goto('http://localhost:5173/#/admin/students', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(1000);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '13_small_mobile_students.png') });

    console.log('✅ All redesign QA screenshots captured successfully in ' + SCREENSHOT_DIR);

  } catch (err) {
    console.error('❌ QA Execution Error:', err);
  } finally {
    await browser.close();
  }
}

runQA();
