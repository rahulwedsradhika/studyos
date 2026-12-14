import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://127.0.0.1:5173';

const AUDIT_ROOT = path.resolve('audit/pratyaksh-v3-public');
const DIRS = {
  metadata: path.join(AUDIT_ROOT, 'metadata'),
  desktopLight: path.join(AUDIT_ROOT, 'screenshots/desktop/light'),
  desktopDark: path.join(AUDIT_ROOT, 'screenshots/desktop/dark'),
  laptopLight: path.join(AUDIT_ROOT, 'screenshots/laptop/light'),
  laptopDark: path.join(AUDIT_ROOT, 'screenshots/laptop/dark'),
  tabletLight: path.join(AUDIT_ROOT, 'screenshots/tablet/light'),
  tabletDark: path.join(AUDIT_ROOT, 'screenshots/tablet/dark'),
  mobileLight: path.join(AUDIT_ROOT, 'screenshots/mobile/light'),
  mobileDark: path.join(AUDIT_ROOT, 'screenshots/mobile/dark'),
  navInteractions: path.join(AUDIT_ROOT, 'interactions/navigation'),
  loginInteractions: path.join(AUDIT_ROOT, 'interactions/login'),
  regInteractions: path.join(AUDIT_ROOT, 'interactions/registration'),
  pricingInteractions: path.join(AUDIT_ROOT, 'interactions/pricing'),
  themeInteractions: path.join(AUDIT_ROOT, 'interactions/theme-toggle'),
  contactSheets: path.join(AUDIT_ROOT, 'contact-sheets'),
  reports: path.join(AUDIT_ROOT, 'reports')
};

// Create all required directories
Object.values(DIRS).forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
});

// Viewport matrix definitions
const VIEWPORTS = [
  { name: 'large-desktop', width: 1920, height: 1080, category: 'desktop', isMobile: false },
  { name: 'desktop', width: 1440, height: 900, category: 'desktop', isMobile: false },
  { name: 'laptop', width: 1280, height: 800, category: 'laptop', isMobile: false },
  { name: 'ipad-landscape', width: 1180, height: 820, category: 'tablet', isMobile: true, hasTouch: true },
  { name: 'tablet-landscape', width: 1024, height: 768, category: 'tablet', isMobile: false },
  { name: 'ipad-portrait', width: 820, height: 1180, category: 'tablet', isMobile: true, hasTouch: true },
  { name: 'small-tablet', width: 768, height: 1024, category: 'tablet', isMobile: true, hasTouch: true },
  { name: 'large-mobile', width: 430, height: 932, category: 'mobile', isMobile: true, hasTouch: true },
  { name: 'standard-mobile', width: 390, height: 844, category: 'mobile', isMobile: true, hasTouch: true },
  { name: 'small-android', width: 360, height: 800, category: 'mobile', isMobile: true, hasTouch: true },
  { name: 'narrow-mobile', width: 320, height: 568, category: 'mobile', isMobile: true, hasTouch: true }
];

async function runAudit() {
  console.log('=== STARTING PRATYAKSH AYURVEDA V3 PUBLIC AUDIT ===');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  const consoleLogs = [];
  const networkFailures = [];

  page.on('console', msg => {
    consoleLogs.push({ type: msg.type(), text: msg.text() });
  });

  page.on('requestfailed', req => {
    networkFailures.push({ url: req.url(), error: req.failure()?.errorText || 'Failed' });
  });

  const screenshotManifest = [];

  // Helper to apply theme
  async function setTheme(themeName) {
    await page.evaluate((theme) => {
      localStorage.setItem('ayur_theme', theme);
      document.documentElement.setAttribute('data-theme', theme);
    }, themeName);
    await new Promise(r => setTimeout(r, 200));
  }

  // Helper to ensure clean unauthenticated state
  async function clearAuth() {
    await page.evaluate(() => {
      localStorage.removeItem('ayur_auth_token');
      localStorage.removeItem('ayur_local_learner');
    });
  }

  // 1. VIEWPORT & THEME MATRIX CAPTURES
  for (const vp of VIEWPORTS) {
    for (const theme of ['light', 'dark']) {
      console.log(`Auditing: ${vp.name} (${vp.width}x${vp.height}) - ${theme.toUpperCase()}`);
      await page.setViewport({
        width: vp.width,
        height: vp.height,
        isMobile: vp.isMobile || false,
        hasTouch: vp.hasTouch || false,
        deviceScaleFactor: 1
      });

      const outDir = DIRS[`${vp.category}${theme.charAt(0).toUpperCase() + theme.slice(1)}`];

      // Load Homepage
      await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle2' });
      await clearAuth();
      await setTheme(theme);
      await new Promise(r => setTimeout(r, 600));

      // 1.1 Home Viewport
      const vpFile = path.join(outDir, `home-${vp.name}-${vp.width}x${vp.height}-${theme}-viewport.png`);
      await page.screenshot({ path: vpFile, fullPage: false });
      screenshotManifest.push({ file: vpFile, viewport: vp.name, width: vp.width, height: vp.height, theme, type: 'viewport' });

      // 1.2 Home Full Page
      const fullFile = path.join(outDir, `home-${vp.name}-${vp.width}x${vp.height}-${theme}-full.png`);
      await page.screenshot({ path: fullFile, fullPage: true });
      screenshotManifest.push({ file: fullFile, viewport: vp.name, width: vp.width, height: vp.height, theme, type: 'full' });

      // 1.3 Hero Section (if element exists)
      const heroEl = await page.$('#hero');
      if (heroEl) {
        const heroFile = path.join(outDir, `hero-${vp.name}-${theme}.png`);
        await heroEl.screenshot({ path: heroFile });
        screenshotManifest.push({ file: heroFile, viewport: vp.name, width: vp.width, height: vp.height, theme, type: 'hero' });
      }

      // 1.4 Pricing Section (scroll and element screenshot)
      const pricingEl = await page.$('#pricing');
      if (pricingEl) {
        await pricingEl.scrollIntoView();
        await new Promise(r => setTimeout(r, 400));
        const pricingFile = path.join(outDir, `pricing-${vp.name}-${theme}.png`);
        await pricingEl.screenshot({ path: pricingFile });
        screenshotManifest.push({ file: pricingFile, viewport: vp.name, width: vp.width, height: vp.height, theme, type: 'pricing' });
      }

      // 1.5 Footer Section
      const footerEl = await page.$('#footer');
      if (footerEl) {
        await footerEl.scrollIntoView();
        await new Promise(r => setTimeout(r, 400));
        const footerFile = path.join(outDir, `footer-${vp.name}-${theme}.png`);
        await footerEl.screenshot({ path: footerFile });
        screenshotManifest.push({ file: footerFile, viewport: vp.name, width: vp.width, height: vp.height, theme, type: 'footer' });
      }

      // 1.6 Login Page for this viewport & theme
      await page.goto(`${BASE_URL}/#/login`, { waitUntil: 'networkidle2' });
      await setTheme(theme);
      await new Promise(r => setTimeout(r, 400));
      const loginFile = path.join(outDir, `login-${vp.name}-${theme}.png`);
      await page.screenshot({ path: loginFile, fullPage: false });
      screenshotManifest.push({ file: loginFile, viewport: vp.name, width: vp.width, height: vp.height, theme, type: 'login' });

      // 1.7 Register Page for this viewport & theme
      await page.goto(`${BASE_URL}/#/register`, { waitUntil: 'networkidle2' });
      await setTheme(theme);
      await new Promise(r => setTimeout(r, 400));
      const regFile = path.join(outDir, `register-${vp.name}-${theme}.png`);
      await page.screenshot({ path: regFile, fullPage: false });
      screenshotManifest.push({ file: regFile, viewport: vp.name, width: vp.width, height: vp.height, theme, type: 'register' });
    }
  }

  // 2. DETAILED INTERACTION AUDIT (Desktop 1440x900 & Mobile 390x844)
  console.log('Capturing interactive states...');

  // 2.1 Navigation Interactions (Desktop)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle2' });
  await setTheme('light');
  await new Promise(r => setTimeout(r, 500));

  // Desktop Header Default
  const navHeaderEl = await page.$('.v3-header-pill');
  if (navHeaderEl) {
    const f = path.join(DIRS.navInteractions, '01_desktop_header_default.png');
    await navHeaderEl.screenshot({ path: f });
  }

  // Desktop Header Scrolled (scroll down 500px)
  await page.evaluate(() => window.scrollTo(0, 500));
  await new Promise(r => setTimeout(r, 400));
  const fScrolled = path.join(DIRS.navInteractions, '02_desktop_header_scrolled.png');
  await page.screenshot({ path: fScrolled, fullPage: false });

  // 2.2 Navigation Interactions (Mobile 390x844)
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 500));

  const fMobHead = path.join(DIRS.navInteractions, '03_mobile_header_closed.png');
  await page.screenshot({ path: fMobHead, fullPage: false });

  // Open Mobile Drawer
  const mobToggle = await page.$('.v3-mobile-toggle');
  if (mobToggle) {
    await mobToggle.click();
    await new Promise(r => setTimeout(r, 400));
    const fMobOpen = path.join(DIRS.navInteractions, '04_mobile_drawer_open.png');
    await page.screenshot({ path: fMobOpen, fullPage: false });

    // Close Drawer
    const closeBtn = await page.$('.v3-mobile-drawer .v3-theme-btn');
    if (closeBtn) await closeBtn.click();
    await new Promise(r => setTimeout(r, 300));
  }

  // 2.3 Pricing Selection Interaction Modal (Desktop)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle2' });
  const pricingAnchor = await page.$('#pricing');
  if (pricingAnchor) {
    await pricingAnchor.scrollIntoView();
    await new Promise(r => setTimeout(r, 500));

    // Capture all 4 plans overview
    const fPricingOverview = path.join(DIRS.pricingInteractions, '01_pricing_4_tiers_overview.png');
    await pricingAnchor.screenshot({ path: fPricingOverview });

    // Click Choose Membership on Featured 12M card
    const choosePlanBtns = await page.$$('.v3-pricing-card button');
    if (choosePlanBtns.length >= 4) {
      await choosePlanBtns[3].click();
      await new Promise(r => setTimeout(r, 600));
      const fModal = path.join(DIRS.pricingInteractions, '02_membership_selection_modal_open.png');
      await page.screenshot({ path: fModal, fullPage: false });

      // Close modal
      const modalClose = await page.$('.v3-modal-close');
      if (modalClose) await modalClose.click();
      await new Promise(r => setTimeout(r, 300));
    }
  }

  // 2.4 Login Interactions (Focused input & validation)
  await page.goto(`${BASE_URL}/#/login`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));

  // Focus email input
  const emailInput = await page.$('input[type="email"]');
  if (emailInput) {
    await emailInput.focus();
    await new Promise(r => setTimeout(r, 200));
    const fLoginFocus = path.join(DIRS.loginInteractions, '01_login_focused_field.png');
    await page.screenshot({ path: fLoginFocus, fullPage: false });

    // Type invalid email and submit for validation state
    await emailInput.type('invalid-scholar-format');
    const pwdInput = await page.$('input[type="password"]');
    if (pwdInput) await pwdInput.type('123');
    const submitBtn = await page.$('button[type="submit"]');
    if (submitBtn) await submitBtn.click();
    await new Promise(r => setTimeout(r, 400));
    const fLoginValidation = path.join(DIRS.loginInteractions, '02_login_form_validation_state.png');
    await page.screenshot({ path: fLoginValidation, fullPage: false });
  }

  // 2.5 Registration Interactions (Focused input & validation)
  await page.goto(`${BASE_URL}/#/register`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));

  const nameInput = await page.$('input[type="text"]');
  if (nameInput) {
    await nameInput.focus();
    await new Promise(r => setTimeout(r, 200));
    const fRegFocus = path.join(DIRS.regInteractions, '01_register_focused_field.png');
    await page.screenshot({ path: fRegFocus, fullPage: false });

    // Try submitting empty for HTML5 validation
    const regSubmitBtn = await page.$('button[type="submit"]');
    if (regSubmitBtn) await regSubmitBtn.click();
    await new Promise(r => setTimeout(r, 400));
    const fRegVal = path.join(DIRS.regInteractions, '02_register_validation_state.png');
    await page.screenshot({ path: fRegVal, fullPage: false });
  }

  // 2.6 Theme Toggle States
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle2' });
  await setTheme('light');
  await new Promise(r => setTimeout(r, 300));
  const fThemeLight = path.join(DIRS.themeInteractions, '01_theme_light_state.png');
  await page.screenshot({ path: fThemeLight, fullPage: false });

  await setTheme('dark');
  await new Promise(r => setTimeout(r, 300));
  const fThemeDark = path.join(DIRS.themeInteractions, '02_theme_dark_state.png');
  await page.screenshot({ path: fThemeDark, fullPage: false });

  // Save metadata
  const metadata = {
    auditDate: new Date().toISOString(),
    branch: 'feature/v3-warm-editorial-homepage',
    commit: 'fe9b09dab431530479fb8c7c4eb6d26570465653',
    baseUrl: BASE_URL,
    browser: 'Chrome / Puppeteer-Core',
    viewportsAudited: VIEWPORTS.length,
    themesAudited: ['light', 'dark'],
    totalScreenshots: screenshotManifest.length,
    consoleLogsCount: consoleLogs.length,
    consoleErrorsCount: consoleLogs.filter(l => l.type === 'error').length,
    networkFailuresCount: networkFailures.length,
    networkFailures: networkFailures
  };

  fs.writeFileSync(path.join(DIRS.metadata, 'audit-metadata.json'), JSON.stringify(metadata, null, 2));
  fs.writeFileSync(path.join(DIRS.metadata, 'screenshot-manifest.json'), JSON.stringify(screenshotManifest, null, 2));
  fs.writeFileSync(path.join(DIRS.metadata, 'console-logs.json'), JSON.stringify(consoleLogs, null, 2));

  console.log(`=== AUDIT SCREENSHOT CAPTURE COMPLETE ===`);
  console.log(`Total Screenshots Captured: ${screenshotManifest.length}`);
  console.log(`Console Errors: ${metadata.consoleErrorsCount}`);
  console.log(`Network Failures: ${metadata.networkFailuresCount}`);

  await browser.close();
}

runAudit().catch(err => {
  console.error('Audit Script Error:', err);
  process.exit(1);
});

