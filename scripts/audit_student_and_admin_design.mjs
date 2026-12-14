import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://127.0.0.1:5173';
const AUDIT_DIR = path.resolve('audit_screenshots');
const STUDENT_DIR = path.join(AUDIT_DIR, 'student');
const ADMIN_DIR = path.join(AUDIT_DIR, 'admin_current');

[STUDENT_DIR, ADMIN_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const VIEWPORTS = [
  { name: '1920x1080_desktop', width: 1920, height: 1080, isMobile: false },
  { name: '1440x900_laptop', width: 1440, height: 900, isMobile: false },
  { name: '1024x768_tablet_land', width: 1024, height: 768, isMobile: false },
  { name: '768x1024_tablet_port', width: 768, height: 1024, isMobile: true, hasTouch: true },
  { name: '430x932_phone_lg', width: 430, height: 932, isMobile: true, hasTouch: true },
  { name: '390x844_phone_std', width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: '375x812_phone_sm', width: 375, height: 812, isMobile: true, hasTouch: true },
];

async function runAudit() {
  console.log('🚀 Starting Comprehensive Visual & Codebase Audit...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // ==========================================
  // PART 1: AUDIT ORIGINAL STUDENT WEBSITE
  // ==========================================
  console.log('\n--- Auditing Student Experience ---');
  
  // 1. Establish student authenticated session
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
    // Ensure student mock auth is available for dashboard
    const mockStudent = {
      id: 'student-demo-1',
      name: 'Dr. Aarav Sharma',
      email: 'aarav.sharma@pratyakshayurveda.com',
      role: 'AIAPGET Aspirant',
      isAuthenticated: true
    };
    localStorage.setItem('ayur_auth_token', 'valid_v3_student_session');
    localStorage.setItem('ayur_local_learner', JSON.stringify(mockStudent));
  });

  // Extract Student Computed Styles
  console.log('Extracting Student Computed Styles...');
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 600));

  const studentTokens = await page.evaluate(() => {
    const rootStyle = window.getComputedStyle(document.documentElement);
    const bodyStyle = window.getComputedStyle(document.body);
    const h1 = document.querySelector('h1');
    const primaryBtn = document.querySelector('.v3-btn-primary') || document.querySelector('.editorial-btn-primary');
    const secondaryBtn = document.querySelector('.v3-btn-secondary') || document.querySelector('.editorial-btn-secondary');
    
    return {
      colors: {
        bgCanvas: rootStyle.getPropertyValue('--bg-canvas').trim(),
        bgSidebar: rootStyle.getPropertyValue('--bg-sidebar').trim(),
        bgSurface: rootStyle.getPropertyValue('--bg-surface').trim(),
        bgCard: rootStyle.getPropertyValue('--bg-card').trim(),
        bgSubtle: rootStyle.getPropertyValue('--bg-subtle').trim(),
        borderSubtle: rootStyle.getPropertyValue('--border-subtle').trim(),
        borderStrong: rootStyle.getPropertyValue('--border-strong').trim(),
        textPrimary: rootStyle.getPropertyValue('--text-primary').trim(),
        textSecondary: rootStyle.getPropertyValue('--text-secondary').trim(),
        textMuted: rootStyle.getPropertyValue('--text-muted').trim(),
        brandTerracotta: rootStyle.getPropertyValue('--brand-terracotta').trim(),
        buttonPrimaryBg: rootStyle.getPropertyValue('--button-primary-bg').trim(),
        buttonPrimaryHover: rootStyle.getPropertyValue('--button-primary-hover').trim()
      },
      typography: {
        bodyFont: bodyStyle.fontFamily,
        bodySize: bodyStyle.fontSize,
        h1Font: h1 ? window.getComputedStyle(h1).fontFamily : null,
        h1Size: h1 ? window.getComputedStyle(h1).fontSize : null,
        h1Weight: h1 ? window.getComputedStyle(h1).fontWeight : null,
        h1LineHeight: h1 ? window.getComputedStyle(h1).lineHeight : null
      },
      buttons: {
        primaryBg: primaryBtn ? window.getComputedStyle(primaryBtn).backgroundColor : null,
        primaryColor: primaryBtn ? window.getComputedStyle(primaryBtn).color : null,
        primaryRadius: primaryBtn ? window.getComputedStyle(primaryBtn).borderRadius : null,
        secondaryBg: secondaryBtn ? window.getComputedStyle(secondaryBtn).backgroundColor : null,
        secondaryColor: secondaryBtn ? window.getComputedStyle(secondaryBtn).color : null,
        secondaryBorder: secondaryBtn ? window.getComputedStyle(secondaryBtn).border : null
      }
    };
  });

  fs.writeFileSync(path.join(AUDIT_DIR, 'student_tokens.json'), JSON.stringify(studentTokens, null, 2));
  console.log('Saved student_tokens.json:', studentTokens);

  // Capture Student Routes at Multiple Viewports
  const studentRoutes = [
    { name: '01_student_home', url: '/#/' },
    { name: '02_student_login', url: '/#/login' },
    { name: '03_student_register', url: '/#/register' },
    { name: '04_student_onboarding_plans', url: '/#/onboarding' },
    { name: '05_student_checkout', url: '/#/onboarding?step=4' },
    { name: '06_student_dashboard', url: '/#/app' },
    { name: '07_student_membership', url: '/#/student/membership' }
  ];

  for (const vp of VIEWPORTS) {
    console.log(`Capturing Student screens at ${vp.name}...`);
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
    for (const r of studentRoutes) {
      try {
        await page.goto(`${BASE_URL}${r.url}`, { waitUntil: 'domcontentloaded', timeout: 12000 });
        await new Promise(res => setTimeout(res, 500));
        await page.screenshot({
          path: path.join(STUDENT_DIR, `${r.name}_${vp.name}.png`),
          captureBeyondViewport: false
        });
      } catch (e) {
        console.error(`Failed ${r.name} at ${vp.name}: ${e.message}`);
      }
    }
  }

  // ==========================================
  // PART 2: AUDIT CURRENT ADMIN PANEL
  // ==========================================
  console.log('\n--- Auditing Current Admin Panel ---');
  
  // Login as admin
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${BASE_URL}/#/admin/login`, { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 600));

  // Perform quick admin login
  await page.evaluate(() => {
    const quickBtn = document.querySelectorAll('.admin-role-quick-btn');
    if (quickBtn && quickBtn[0]) quickBtn[0].click();
  });
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => {
    const form = document.querySelector('form');
    if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 1200));

  // Extract Admin Computed Styles to document current inconsistencies
  const adminCurrentStyles = await page.evaluate(() => {
    const rootStyle = window.getComputedStyle(document.documentElement);
    const bodyStyle = window.getComputedStyle(document.body);
    const sidebar = document.querySelector('.admin-sidebar');
    const header = document.querySelector('.admin-header');
    const title = document.querySelector('.admin-page-title');
    const table = document.querySelector('.admin-table');
    const primaryBtn = document.querySelector('.admin-btn-primary');

    return {
      colors: {
        adminBgBase: rootStyle.getPropertyValue('--admin-bg-base').trim(),
        adminBgSurface: rootStyle.getPropertyValue('--admin-bg-surface').trim(),
        adminBgSidebar: rootStyle.getPropertyValue('--admin-bg-sidebar').trim(),
        adminGreenPrimary: rootStyle.getPropertyValue('--admin-green-primary').trim(),
        adminGoldPrimary: rootStyle.getPropertyValue('--admin-gold-primary').trim(),
        sidebarComputedBg: sidebar ? window.getComputedStyle(sidebar).backgroundColor : null,
        headerComputedBg: header ? window.getComputedStyle(header).backgroundColor : null
      },
      typography: {
        titleFont: title ? window.getComputedStyle(title).fontFamily : null,
        titleSize: title ? window.getComputedStyle(title).fontSize : null,
        titleWeight: title ? window.getComputedStyle(title).fontWeight : null,
        titleColor: title ? window.getComputedStyle(title).color : null
      },
      table: {
        headerBg: table ? window.getComputedStyle(table.querySelector('th') || table).backgroundColor : null,
        rowBorder: table ? window.getComputedStyle(table.querySelector('td') || table).borderColor : null
      },
      button: {
        primaryBg: primaryBtn ? window.getComputedStyle(primaryBtn).backgroundColor : null,
        primaryColor: primaryBtn ? window.getComputedStyle(primaryBtn).color : null
      }
    };
  });

  fs.writeFileSync(path.join(AUDIT_DIR, 'admin_current_styles.json'), JSON.stringify(adminCurrentStyles, null, 2));
  console.log('Saved admin_current_styles.json:', adminCurrentStyles);

  // Capture All Admin Routes
  const adminRoutes = [
    { name: '01_admin_login', url: '/#/admin/login' },
    { name: '02_admin_dashboard', url: '/#/admin/dashboard' },
    { name: '03_admin_students', url: '/#/admin/students' },
    { name: '04_admin_plans', url: '/#/admin/plans' },
    { name: '05_admin_payments', url: '/#/admin/payments' },
    { name: '06_admin_reconciliation', url: '/#/admin/reconciliation' },
    { name: '07_admin_bank_email', url: '/#/admin/bank-email' },
    { name: '08_admin_supabase', url: '/#/admin/supabase' },
    { name: '09_admin_reports', url: '/#/admin/reports' }
  ];

  for (const vp of VIEWPORTS) {
    console.log(`Capturing Admin screens at ${vp.name}...`);
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
    for (const r of adminRoutes) {
      try {
        await page.goto(`${BASE_URL}${r.url}`, { waitUntil: 'domcontentloaded', timeout: 12000 });
        await new Promise(res => setTimeout(res, 600));
        await page.screenshot({
          path: path.join(ADMIN_DIR, `${r.name}_${vp.name}.png`),
          captureBeyondViewport: false
        });
      } catch (e) {
        console.error(`Failed Admin ${r.name} at ${vp.name}: ${e.message}`);
      }
    }
  }

  await browser.close();
  console.log('✅ Audit Completed! Screenshots and Tokens captured.');
}

runAudit().catch(err => {
  console.error('Audit script error:', err);
  process.exit(1);
});

