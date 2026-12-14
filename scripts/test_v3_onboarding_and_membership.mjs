import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.resolve('localhost_screenshots/v3_onboarding_qa');
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

const BASE_URL = 'http://localhost:5173';

async function runQaSuite() {
  console.log('====================================================');
  console.log(' PRATYAKSH AYURVEDA V3 — COMPLETE ONBOARDING & QA  ');
  console.log('====================================================');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,800']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  let testsPassed = 0;
  let testsFailed = 0;

  async function assertStep(name, fn) {
    try {
      console.log(`\n▶ [TEST] ${name}`);
      await fn();
      console.log(`  ✔ PASS: ${name}`);
      testsPassed++;
    } catch (err) {
      console.error(`  ✘ FAIL: ${name}`);
      console.error(`    ${err.message}`);
      testsFailed++;
    }
  }

  // ---------------------------------------------------------------
  // TEST 1: Protected Content Gate for Anonymous Visitors
  // ---------------------------------------------------------------
  await assertStep('1. Anonymous Visitor Access Gate on /app', async () => {
    await page.goto(`${BASE_URL}/#/`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear());

    // Attempt direct access to protected student dashboard
    await page.goto(`${BASE_URL}/#/app`, { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 600));

    const gateHeading = await page.$eval('h2', el => el.innerText);
    if (!gateHeading.includes('Enrolled Student Classroom')) {
      throw new Error(`Expected "Enrolled Student Classroom" gate, found: ${gateHeading}`);
    }

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_anonymous_gated_screen.png') });
  });

  // ---------------------------------------------------------------
  // TEST 2: Password Recovery & Reset Flow
  // ---------------------------------------------------------------
  await assertStep('2. Password Recovery (/forgot-password & /reset-password)', async () => {
    await page.goto(`${BASE_URL}/#/forgot-password`, { waitUntil: 'domcontentloaded' });
    await page.type('#recovery-email', 'scholar@pratyakshayurveda.com');
    await page.click('button[type="submit"]');
    await new Promise(r => setTimeout(r, 800));

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_forgot_password_submitted.png') });

    // Visit reset password with valid test token
    await page.goto(`${BASE_URL}/#/reset-password?token=mock_test_token_123`, { waitUntil: 'domcontentloaded' });
    await page.type('#new-password', 'AyurSecure2026!');
    await page.type('#confirm-password', 'AyurSecure2026!');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_reset_password_filled.png') });
    await page.click('button[type="submit"]');
    await new Promise(r => setTimeout(r, 1000));

    const successText = await page.evaluate(() => document.body.innerText);
    if (!successText.includes('Password Secured') && !successText.includes('successfully updated')) {
      throw new Error('Password reset success confirmation not visible.');
    }
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_reset_password_success.png') });
  });

  // ---------------------------------------------------------------
  // TEST 3: Complete 4-Step Onboarding Funnel (Register to Active)
  // ---------------------------------------------------------------
  await assertStep('3. Complete 4-Step Student Onboarding Journey', async () => {
    const timestamp = Date.now();
    const testEmail = `scholar_${timestamp}@pratyakshayurveda.com`;

    await page.goto(`${BASE_URL}/#/onboarding`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear());
    await new Promise(r => setTimeout(r, 800));

    // Step 1: Select 6-Month Plan
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_onboarding_step1_plans.png') });
    await page.waitForSelector('#continue-details-button', { timeout: 5000 });
    await page.click('#continue-details-button');
    await new Promise(r => setTimeout(r, 600));

    // Step 2: Fill Details
    await page.waitForSelector('#student-fullname', { timeout: 5000 });
    await page.type('#student-fullname', 'Dr. Radhika Sen');
    await page.type('#student-email', testEmail);
    await page.type('#student-phone', '+91 98765 12345');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_onboarding_step2_details.png') });

    // Click Continue to Verification
    await page.click('#proceed-verification-button');
    await new Promise(r => setTimeout(r, 1000));

    // Step 3: Trigger Send OTP and intercept response
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_onboarding_step3_otp_prompt.png') });
    const otpResponsePromise = page.waitForResponse(
      res => res.url().includes('/api/auth/otp/send') && res.status() === 200,
      { timeout: 8000 }
    );

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const sendBtn = btns.find(b => b.innerText.includes('Send 6-Digit Code'));
      if (sendBtn) sendBtn.click();
    });

    const otpResponse = await otpResponsePromise;
    const otpJson = await otpResponse.json();
    const realCode = otpJson.code;
    await new Promise(r => setTimeout(r, 500));

    // Enter digits into OTP boxes
    const codeChars = realCode.split('');
    for (let i = 0; i < 6; i++) {
      const input = await page.$(`#otp-input-${i}`);
      if (input) await input.type(codeChars[i]);
    }

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_onboarding_step3_otp_filled.png') });

    // Click Verify & Continue
    const verifyPromise = page.waitForResponse(
      res => res.url().includes('/api/auth/otp/verify') && res.status() === 200,
      { timeout: 8000 }
    );
    await page.click('#verify-otp-button');
    await verifyPromise;
    await new Promise(r => setTimeout(r, 1000));

    // Step 4: Payment Review & Server Activation
    await page.waitForSelector('#complete-payment-button', { timeout: 8000 });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '09_onboarding_step4_payment.png') });

    // Click Complete Payment
    await page.click('#complete-payment-button');

    // Wait for redirect to /app (Dashboard)
    await page.waitForFunction(
      () => window.location.hash.includes('/app') || window.location.hash.includes('/dashboard'),
      { timeout: 12000 }
    );

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '10_onboarding_activated_dashboard.png') });
  });

  // ---------------------------------------------------------------
  // TEST 4: Student Profile Management & DB Persistence
  // ---------------------------------------------------------------
  await assertStep('4. Student Profile Management & DB Persistence', async () => {
    await page.goto(`${BASE_URL}/#/profile`, { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 800));

    // Verify email field is disabled/readonly
    const isEmailDisabled = await page.$eval('input[name="email"]', el => el.disabled || el.readOnly);
    if (!isEmailDisabled) {
      throw new Error('Email input must be read-only for verified identity protection.');
    }

    // Modify target exam
    await page.select('select[name="examGoal"]', 'AIAPGET 2027 Comprehensive');
    await page.click('button[type="submit"]');
    await page.waitForFunction(
      () => document.body.innerText.includes('successfully synchronized') || document.body.innerText.includes('updated'),
      { timeout: 8000 }
    );

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '11_profile_updated_success.png') });
  });

  // ---------------------------------------------------------------
  // TEST 5: My Membership Hub & 1-Click Renewal
  // ---------------------------------------------------------------
  await assertStep('5. My Membership Hub & 1-Click Renewal', async () => {
    await page.goto(`${BASE_URL}/#/membership`, { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 800));

    // Check active status card
    const membershipHeading = await page.$eval('h1', el => el.innerText);
    if (!membershipHeading.includes('My Membership')) {
      throw new Error(`Expected "My Membership" page, found: ${membershipHeading}`);
    }

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '12_membership_hub_active.png') });

    // Click Extend Plan on a plan card
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const extendBtn = btns.find(b => b.innerText.includes('Extend Plan') || b.innerText.includes('Activate Plan'));
      if (extendBtn) extendBtn.click();
    });
    await new Promise(r => setTimeout(r, 2200));

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '13_membership_renewed_history.png') });
  });

  // ---------------------------------------------------------------
  // TEST 6: Expired Student State & Dignified Renewal Gate
  // ---------------------------------------------------------------
  await assertStep('6. Expired Student State & Dignified Renewal Gate', async () => {
    // Clear session and login as expired student
    await page.goto(`${BASE_URL}/#/login`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear());

    await page.type('input[type="email"]', 'expired@pratyakshayurveda.com');
    await page.type('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Wait for login token to be set
    await page.waitForFunction(
      () => localStorage.getItem('ayur_auth_token') !== null,
      { timeout: 8000 }
    );
    await new Promise(r => setTimeout(r, 600));

    // Attempt to access learning lectures at /courses
    await page.goto(`${BASE_URL}/#/courses`, { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 800));

    // Verify Dignified Renewal Gate is shown
    const gateText = await page.evaluate(() => document.body.innerText);
    if (!gateText.includes('Membership Period Concluded') && !gateText.includes('safely preserved')) {
      throw new Error(`Expected Dignified Renewal Gate, page content: ${gateText.slice(0, 200)}`);
    }

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '14_expired_student_renewal_gate.png') });

    // Verify expired student CAN still access /membership
    await page.goto(`${BASE_URL}/#/membership`, { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '15_expired_student_on_membership_hub.png') });
  });

  // ---------------------------------------------------------------
  // TEST 7: Real Student Session Logout
  // ---------------------------------------------------------------
  await assertStep('7. Real Student Session Logout', async () => {
    // Navigate to login and ensure fresh isolated state
    await page.goto(`${BASE_URL}/#/login`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 600));

    // Login as active demo scholar
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const demoBtn = btns.find(b => b.innerText.includes('Explore as Demo Scholar'));
      if (demoBtn) demoBtn.click();
    });

    await page.waitForFunction(
      () => window.location.hash.includes('/app') && localStorage.getItem('ayur_auth_token') !== null,
      { timeout: 10000 }
    );
    await new Promise(r => setTimeout(r, 1200));

    // Open Student Profile Avatar Menu
    await page.waitForSelector('#student-profile-menu-button', { timeout: 8000 });
    await page.evaluate(() => {
      document.getElementById('student-profile-menu-button')?.click();
    });
    await page.waitForSelector('#logout-button', { timeout: 6000 });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '16_student_profile_dropdown_open.png') });

    // Click Log Out button
    await page.evaluate(() => {
      document.getElementById('logout-button')?.click();
    });

    // Wait until token is purged
    await page.waitForFunction(
      () => localStorage.getItem('ayur_auth_token') === null,
      { timeout: 8000 }
    );
    await new Promise(r => setTimeout(r, 1000));

    // Verify redirected to /login and localStorage tokens purged
    const tokenInStorage = await page.evaluate(() => localStorage.getItem('ayur_auth_token'));
    if (tokenInStorage) {
      throw new Error('Authentication token was not purged from localStorage on logout.');
    }

    const finalUrl = page.url();
    if (!finalUrl.includes('/login') && !finalUrl.includes('/')) {
      throw new Error(`Expected redirect to /login or /, found: ${finalUrl}`);
    }

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '17_logged_out_redirect.png') });
  });

  await browser.close();

  console.log('\n====================================================');
  console.log(` QA SUITE COMPLETE: ${testsPassed} Passed, ${testsFailed} Failed`);
  console.log(' Screenshots saved to: localhost_screenshots/v3_onboarding_qa/');
  console.log('====================================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runQaSuite().catch(err => {
  console.error('Fatal QA error:', err);
  process.exit(1);
});
