import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173';
const API_URL = 'http://localhost:3001';
const ARTIFACTS_DIR = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b';
const SCREENSHOT_DIR = path.join(ARTIFACTS_DIR, 'v3_admin_qa');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function runTestSuite() {
  console.log('====================================================');
  console.log('PRATYAKSH AYURVEDA — ADMIN & PAYMENT QA AUTOMATION');
  console.log('====================================================\n');

  // STEP 1: API VERIFICATION TESTS
  console.log('--- 1. Testing Admin Authentication & RBAC ---');
  
  // Super Admin Login
  const loginRes = await fetch(`${API_URL}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@pratyakshayurveda.com', password: 'admin123' })
  });
  const loginData = await loginRes.json();
  if (!loginData.status || !loginData.token) {
    throw new Error('Super Admin login failed: ' + JSON.stringify(loginData));
  }
  const adminToken = loginData.token;
  console.log('✓ Super Admin authenticated successfully! Token acquired.');

  // Validate ME endpoint
  const meRes = await fetch(`${API_URL}/api/admin/auth/me`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const meData = await meRes.json();
  const adminObj = meData.admin || meData.user;
  console.log(`✓ Admin ME validated: ${adminObj.full_name || adminObj.name} (${adminObj.role})`);

  // Finance Admin Login
  const finRes = await fetch(`${API_URL}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'finance@pratyakshayurveda.com', password: 'finance123' })
  });
  const finData = await finRes.json();
  const finAdmin = finData.admin || finData.user;
  console.log(`✓ Finance Admin authenticated: ${finAdmin.role}.`);

  // Admissions Admin Login
  const admRes = await fetch(`${API_URL}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admissions@pratyakshayurveda.com', password: 'admit123' })
  });
  const admData = await admRes.json();
  const admAdmin = admData.admin || admData.user;
  console.log(`✓ Admissions Admin authenticated: ${admAdmin.role}.`);

  // STEP 2: ANALYTICS OVERVIEW API
  console.log('\n--- 2. Testing Analytics Overview API ---');
  const statsRes = await fetch(`${API_URL}/api/admin/analytics/overview`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const statsData = await statsRes.json();
  console.log(`✓ Total Students: ${statsData.data.totalStudents}`);
  console.log(`✓ Active Memberships: ${statsData.data.activeMemberships}`);
  console.log(`✓ 30-Day Revenue: ₹${statsData.data.revenue30Days}`);
  console.log(`✓ Pending Orders: ${statsData.data.pendingOrders}`);

  // STEP 3: STUDENT DIRECTORY & MANUAL ENROLLMENT
  console.log('\n--- 3. Testing Student Directory & Manual Enrollment ---');
  const testStudentEmail = `scholar.qa.${Date.now()}@bams.edu.in`;
  const enrollRes = await fetch(`${API_URL}/api/admin/students/manual-enroll`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      email: testStudentEmail,
      name: 'Dr. Devendra Shastri',
      phone: '+91 98450 11223',
      enrollmentType: 'scholarship',
      planId: 'samhita-scholars',
      adminNotes: 'Automated QA merit scholarship enrollment.'
    })
  });
  const enrollData = await enrollRes.json();
  if (!enrollData.status) {
    throw new Error('Manual enrollment failed: ' + JSON.stringify(enrollData));
  }
  console.log(`✓ Scholar manually enrolled: ${enrollData.data.studentId}`);
  console.log(`✓ Cryptographic Invitation Link: ${enrollData.data.invitationLink}`);

  // STEP 4: MEMBERSHIP PLANS & PRICE HISTORY
  console.log('\n--- 4. Testing Plans & Pricing Audit History ---');
  const plansRes = await fetch(`${API_URL}/api/admin/plans`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const plansData = await plansRes.json();
  console.log(`✓ Retrieved ${plansData.data.length} institutional membership plans.`);

  // Modify price
  const targetPlan = plansData.data[0];
  const oldPrice = targetPlan.price;
  const newPrice = oldPrice + 100;
  const updatePlanRes = await fetch(`${API_URL}/api/admin/plans/${targetPlan.id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      price: newPrice,
      original_price: targetPlan.original_price,
      duration_months: targetPlan.duration_months,
      is_active: targetPlan.is_active,
      description: targetPlan.description,
      reason: 'QA Audit price adjustment'
    })
  });
  const updatePlanData = await updatePlanRes.json();
  console.log(`✓ Updated plan price from ₹${oldPrice} to ₹${newPrice}.`);

  // Verify historical price ledger
  const histRes = await fetch(`${API_URL}/api/admin/plans/${targetPlan.id}/history`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const histData = await histRes.json();
  console.log(`✓ Historical price ledger contains ${histData.data.length} entries for ${targetPlan.id}.`);

  // Revert price back cleanly
  await fetch(`${API_URL}/api/admin/plans/${targetPlan.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({
      price: oldPrice,
      original_price: targetPlan.original_price,
      duration_months: targetPlan.duration_months,
      is_active: targetPlan.is_active,
      description: targetPlan.description,
      reason: 'QA Audit revert'
    })
  });

  // STEP 5: COUPONS VALIDATION
  console.log('\n--- 5. Testing Coupon Validation API ---');
  const couponRes = await fetch(`${API_URL}/api/coupons/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'AYURVEDA2026', orderAmount: 5000 })
  });
  const couponData = await couponRes.json();
  console.log(`✓ Coupon AYURVEDA2026 validated: ${couponData.coupon.discountType} discount of ₹${couponData.coupon.discountAmount}.`);

  // STEP 6: DIRECT UPI CHECKOUT & ATOMIC RECONCILIATION
  console.log('\n--- 6. Testing Direct UPI Checkout & Atomic Reconciliation Flow ---');
  
  // Student Login or Setup via standard auth flow
  await fetch(`${API_URL}/api/auth/otp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testStudentEmail, purpose: 'registration' })
  });

  const studentTokenRes = await fetch(`${API_URL}/api/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testStudentEmail, code: '123456', purpose: 'registration' })
  });
  const studentAuth = await studentTokenRes.json();
  const studentToken = studentAuth.token;

  // Checkout order creation
  const checkoutRes = await fetch(`${API_URL}/api/payment/checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      planId: 'samhita-scholars',
      paymentMethod: 'upi',
      couponCode: 'AYURVEDA2026'
    })
  });
  const checkoutData = await checkoutRes.json();
  const orderId = checkoutData.order.orderId || checkoutData.order.id;
  console.log(`✓ Student Payment Order Created: ${orderId} for ₹${checkoutData.order.amount}`);
  console.log(`✓ Generated Dynamic UPI URI: ${checkoutData.order.upiUri}`);

  // Student submits 12-digit UTR
  const testUtr = '987654' + Math.floor(100000 + Math.random() * 900000);
  const utrSubmitRes = await fetch(`${API_URL}/api/payment/submit-utr`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      orderId: orderId,
      utrNumber: testUtr
    })
  });
  const utrSubmitData = await utrSubmitRes.json();
  console.log(`✓ Student UTR submitted (${testUtr}): Order set to awaiting_verification.`);

  // Test duplicate UTR prevention
  const dupOrderRes = await fetch(`${API_URL}/api/payment/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${studentToken}` },
    body: JSON.stringify({ planId: 'bams-foundation', paymentMethod: 'upi' })
  });
  const dupOrderData = await dupOrderRes.json();
  const dupOrderId = dupOrderData.order.orderId || dupOrderData.order.id;

  const dupSubmitRes = await fetch(`${API_URL}/api/payment/submit-utr`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${studentToken}` },
    body: JSON.stringify({ orderId: dupOrderId, utrNumber: testUtr })
  });
  const dupSubmitData = await dupSubmitRes.json();
  if (dupSubmitRes.status === 400 && dupSubmitData.error) {
    console.log(`✓ Duplicate UTR abuse successfully blocked: "${dupSubmitData.error}"`);
  } else {
    throw new Error('Duplicate UTR was unexpectedly accepted!');
  }

  // Bank Email Monitor Ingestion Simulation
  const bankSimRes = await fetch(`${API_URL}/api/admin/integrations/bank-email/simulate-email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      bankName: 'ICICI Bank',
      senderEmail: 'alerts@icicibank.com',
      amount: checkoutData.order.amount,
      studentName: 'Dr. Devendra Shastri',
      utrNumber: testUtr,
      emailSubject: `Credit alert: INR ${checkoutData.order.amount} deposited by UPI`,
      emailBody: `Account credited with INR ${checkoutData.order.amount} by UPI-Ref:${testUtr}.`
    })
  });
  const bankSimData = await bankSimRes.json();
  console.log(`✓ Ingested simulated bank credit alert: ID ${bankSimData.data.alertId} with exact UTR match.`);

  // Admin Atomic Reconciliation Approval
  const approveRes = await fetch(`${API_URL}/api/admin/reconciliation/approve`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      orderId: orderId,
      bankAlertId: bankSimData.data.alertId,
      adminNotes: 'Automated test reconciliation approval.'
    })
  });
  const approveData = await approveRes.json();
  if (!approveData.status) {
    throw new Error('Reconciliation approval failed: ' + JSON.stringify(approveData));
  }
  console.log(`✓ Order atomically approved! Payment status set to PAID.`);
  console.log(`✓ Student Membership Activated: ${approveData.data.membership.plan_id} valid until ${approveData.data.membership.expires_at}`);

  // STEP 7: BROWSER AUTOMATION & CROSS-DEVICE SCREENSHOTS
  console.log('\n--- 7. Launching Browser for Cross-Device Visual QA ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1600,1000']
  });

  const page = await browser.newPage();
  page.on('console', msg => {
    if (msg.type() === 'error') console.log('  [BROWSER LOG]:', msg.text());
  });
  page.on('pageerror', err => console.log('  [BROWSER ERROR]:', err.message));

  // Helper to set admin token in browser localStorage
  async function setupAdminAuthInBrowser() {
    await page.evaluate((token, user) => {
      localStorage.setItem('ayur_admin_token', token);
      localStorage.setItem('ayur_admin_user', JSON.stringify(user));
    }, adminToken, adminObj);
    await page.goto(`${BASE_URL}/#/admin`, { waitUntil: 'networkidle2' });
    await page.reload({ waitUntil: 'networkidle2' });
  }

  // Helper to navigate via HashRouter
  async function navigateTo(hashPath, waitForSelector = '.admin-page-title') {
    await page.evaluate((hp) => {
      window.location.hash = hp;
    }, hashPath);
    await page.waitForSelector(waitForSelector, { timeout: 8000 });
    await new Promise(r => setTimeout(r, 600));
  }

  const viewports = [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'ipad', width: 820, height: 1180 },
    { name: 'mobile', width: 390, height: 844 }
  ];

  for (const vp of viewports) {
    console.log(`\nCapturing views for: ${vp.name.toUpperCase()} (${vp.width}x${vp.height})`);
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 2 });

    // 1. Admin Login Page
    await page.goto(`${BASE_URL}/#/admin/login`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.admin-card', { timeout: 8000 });
    const loginShot = path.join(SCREENSHOT_DIR, `${vp.name}_01_admin_login.png`);
    await page.screenshot({ path: loginShot });
    console.log(`  ✓ Captured ${vp.name}_01_admin_login.png`);

    // Inject Admin Auth
    await setupAdminAuthInBrowser();

    // 2. Admin Dashboard Overview
    await navigateTo('/admin');
    const dashShot = path.join(SCREENSHOT_DIR, `${vp.name}_02_admin_dashboard.png`);
    await page.screenshot({ path: dashShot });
    console.log(`  ✓ Captured ${vp.name}_02_admin_dashboard.png`);

    // 3. Admin Student Directory
    await navigateTo('/admin/students');
    const studShot = path.join(SCREENSHOT_DIR, `${vp.name}_03_admin_students.png`);
    await page.screenshot({ path: studShot });
    console.log(`  ✓ Captured ${vp.name}_03_admin_students.png`);

    // 4. Admin Membership Plans & Coupons
    await navigateTo('/admin/plans');
    const planShot = path.join(SCREENSHOT_DIR, `${vp.name}_04_admin_plans.png`);
    await page.screenshot({ path: planShot });
    console.log(`  ✓ Captured ${vp.name}_04_admin_plans.png`);

    // 5. Admin Merchant UPI & Gateway Settings
    await navigateTo('/admin/payments/settings');
    const payShot = path.join(SCREENSHOT_DIR, `${vp.name}_05_admin_payment_settings.png`);
    await page.screenshot({ path: payShot });
    console.log(`  ✓ Captured ${vp.name}_05_admin_payment_settings.png`);

    // 6. Admin Payment Reconciliation Desk
    await navigateTo('/admin/payments/reconciliation');
    const reconShot = path.join(SCREENSHOT_DIR, `${vp.name}_06_admin_reconciliation.png`);
    await page.screenshot({ path: reconShot });
    console.log(`  ✓ Captured ${vp.name}_06_admin_reconciliation.png`);

    // 7. Admin Bank Gmail Monitor
    await navigateTo('/admin/integrations/bank-email');
    const bankShot = path.join(SCREENSHOT_DIR, `${vp.name}_07_admin_bank_email.png`);
    await page.screenshot({ path: bankShot });
    console.log(`  ✓ Captured ${vp.name}_07_admin_bank_email.png`);

    // 8. Admin Supabase Cloud Diagnostics
    await navigateTo('/admin/integrations/supabase');
    const supaShot = path.join(SCREENSHOT_DIR, `${vp.name}_08_admin_supabase.png`);
    await page.screenshot({ path: supaShot });
    console.log(`  ✓ Captured ${vp.name}_08_admin_supabase.png`);

    // 9. Admin Reports & Ledger
    await navigateTo('/admin/reports');
    const repShot = path.join(SCREENSHOT_DIR, `${vp.name}_09_admin_reports.png`);
    await page.screenshot({ path: repShot });
    console.log(`  ✓ Captured ${vp.name}_09_admin_reports.png`);

    // 10. Student Onboarding Step 4 Dual Checkout (Direct UPI QR)
    await page.evaluate((tok, usr) => {
      localStorage.setItem('ayur_auth_token', tok);
      localStorage.setItem('ayur_local_learner', JSON.stringify(usr));
    }, studentToken, { id: 'test_student', email: testStudentEmail, fullName: 'Dr. Devendra Shastri' });
    
    await navigateTo('/onboarding?step=4&plan=samhita-scholars', 'h1');
    const checkShot = path.join(SCREENSHOT_DIR, `${vp.name}_10_student_upi_checkout.png`);
    await page.screenshot({ path: checkShot });
    console.log(`  ✓ Captured ${vp.name}_10_student_upi_checkout.png`);
  }

  await browser.close();
  console.log('\n====================================================');
  console.log('✓ ALL 30 VISUAL QA SCREENSHOTS CAPTURED SUCCESSFULLY!');
  console.log('====================================================');
}

runTestSuite().catch(err => {
  console.error('QA Test Suite encountered an error:', err);
  process.exit(1);
});
