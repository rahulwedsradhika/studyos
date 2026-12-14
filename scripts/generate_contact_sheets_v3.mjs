import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const AUDIT_ROOT = path.resolve('audit/pratyaksh-v3-public');
const CONTACT_SHEETS_DIR = path.join(AUDIT_ROOT, 'contact-sheets');

if (!fs.existsSync(CONTACT_SHEETS_DIR)) {
  fs.mkdirSync(CONTACT_SHEETS_DIR, { recursive: true });
}

function toBase64Image(filePath) {
  if (!fs.existsSync(filePath)) return '';
  const ext = path.extname(filePath).slice(1);
  const data = fs.readFileSync(filePath).toString('base64');
  return `data:image/${ext};base64,${data}`;
}

const SHEETS = [
  {
    id: 'desktop-light-overview',
    title: 'Desktop Light Theme Overview',
    subtitle: 'Pratyaksh Ayurveda V3 • 1920x1080 & 1440x900 Resolutions',
    items: [
      { label: 'Large Desktop 1920x1080 (Viewport)', file: 'screenshots/desktop/light/home-large-desktop-1920x1080-light-viewport.png' },
      { label: 'Desktop 1440x900 (Viewport)', file: 'screenshots/desktop/light/home-desktop-1440x900-light-viewport.png' },
      { label: 'Hero Section 1440x900', file: 'screenshots/desktop/light/hero-desktop-light.png' },
      { label: 'Pricing Section 1440x900', file: 'screenshots/desktop/light/pricing-desktop-light.png' },
      { label: 'Login Screen 1440x900', file: 'screenshots/desktop/light/login-desktop-light.png' },
      { label: 'Registration Screen 1440x900', file: 'screenshots/desktop/light/register-desktop-light.png' }
    ]
  },
  {
    id: 'desktop-dark-overview',
    title: 'Desktop Dark Theme Overview',
    subtitle: 'Pratyaksh Ayurveda V3 • 1920x1080 & 1440x900 Dark Mode',
    items: [
      { label: 'Large Desktop 1920x1080 Dark (Viewport)', file: 'screenshots/desktop/dark/home-large-desktop-1920x1080-dark-viewport.png' },
      { label: 'Desktop 1440x900 Dark (Viewport)', file: 'screenshots/desktop/dark/home-desktop-1440x900-dark-viewport.png' },
      { label: 'Hero Section Dark 1440x900', file: 'screenshots/desktop/dark/hero-desktop-dark.png' },
      { label: 'Pricing Section Dark 1440x900', file: 'screenshots/desktop/dark/pricing-desktop-dark.png' },
      { label: 'Login Screen Dark 1440x900', file: 'screenshots/desktop/dark/login-desktop-dark.png' },
      { label: 'Registration Screen Dark 1440x900', file: 'screenshots/desktop/dark/register-desktop-dark.png' }
    ]
  },
  {
    id: 'mobile-light-overview',
    title: 'Mobile Light Theme Overview',
    subtitle: 'Responsive Stacking across 320px, 360px, 390px, and 430px',
    items: [
      { label: 'Standard Mobile 390x844 (Viewport)', file: 'screenshots/mobile/light/home-standard-mobile-390x844-light-viewport.png' },
      { label: 'Large Mobile 430x932 (Viewport)', file: 'screenshots/mobile/light/home-large-mobile-430x932-light-viewport.png' },
      { label: 'Small Android 360x800 (Viewport)', file: 'screenshots/mobile/light/home-small-android-360x800-light-viewport.png' },
      { label: 'Narrow Mobile 320x568 (Viewport)', file: 'screenshots/mobile/light/home-narrow-mobile-320x568-light-viewport.png' },
      { label: 'Mobile Pricing 390x844', file: 'screenshots/mobile/light/pricing-standard-mobile-light.png' },
      { label: 'Mobile Drawer Open 390x844', file: 'interactions/navigation/04_mobile_drawer_open.png' }
    ]
  },
  {
    id: 'mobile-dark-overview',
    title: 'Mobile Dark Theme Overview',
    subtitle: 'Night Mode Ergonomics across 320px, 360px, 390px, and 430px',
    items: [
      { label: 'Standard Mobile 390x844 Dark (Viewport)', file: 'screenshots/mobile/dark/home-standard-mobile-390x844-dark-viewport.png' },
      { label: 'Large Mobile 430x932 Dark (Viewport)', file: 'screenshots/mobile/dark/home-large-mobile-430x932-dark-viewport.png' },
      { label: 'Small Android 360x800 Dark (Viewport)', file: 'screenshots/mobile/dark/home-small-android-360x800-dark-viewport.png' },
      { label: 'Narrow Mobile 320x568 Dark (Viewport)', file: 'screenshots/mobile/dark/home-narrow-mobile-320x568-dark-viewport.png' },
      { label: 'Mobile Pricing Dark 390x844', file: 'screenshots/mobile/dark/pricing-standard-mobile-dark.png' },
      { label: 'Mobile Login Dark 390x844', file: 'screenshots/mobile/dark/login-standard-mobile-dark.png' }
    ]
  },
  {
    id: 'tablet-light-overview',
    title: 'Tablet & iPad Light Theme Overview',
    subtitle: 'iPad Portrait (820x1180), iPad Landscape (1180x820), and 1024x768',
    items: [
      { label: 'iPad Portrait 820x1180 (Viewport)', file: 'screenshots/tablet/light/home-ipad-portrait-820x1180-light-viewport.png' },
      { label: 'iPad Landscape 1180x820 (Viewport)', file: 'screenshots/tablet/light/home-ipad-landscape-1180x820-light-viewport.png' },
      { label: 'Tablet Landscape 1024x768 (Viewport)', file: 'screenshots/tablet/light/home-tablet-landscape-1024x768-light-viewport.png' },
      { label: 'Small Tablet 768x1024 (Viewport)', file: 'screenshots/tablet/light/home-small-tablet-768x1024-light-viewport.png' },
      { label: 'iPad Portrait Pricing 820x1180', file: 'screenshots/tablet/light/pricing-ipad-portrait-light.png' },
      { label: 'iPad Portrait Login 820x1180', file: 'screenshots/tablet/light/login-ipad-portrait-light.png' }
    ]
  },
  {
    id: 'tablet-dark-overview',
    title: 'Tablet & iPad Dark Theme Overview',
    subtitle: 'Dark Mode Tablet Breakpoints & Proportions',
    items: [
      { label: 'iPad Portrait 820x1180 Dark (Viewport)', file: 'screenshots/tablet/dark/home-ipad-portrait-820x1180-dark-viewport.png' },
      { label: 'iPad Landscape 1180x820 Dark (Viewport)', file: 'screenshots/tablet/dark/home-ipad-landscape-1180x820-dark-viewport.png' },
      { label: 'Tablet Landscape 1024x768 Dark (Viewport)', file: 'screenshots/tablet/dark/home-tablet-landscape-1024x768-dark-viewport.png' },
      { label: 'Small Tablet 768x1024 Dark (Viewport)', file: 'screenshots/tablet/dark/home-small-tablet-768x1024-dark-viewport.png' },
      { label: 'iPad Portrait Pricing Dark 820x1180', file: 'screenshots/tablet/dark/pricing-ipad-portrait-dark.png' },
      { label: 'iPad Portrait Login Dark 820x1180', file: 'screenshots/tablet/dark/login-ipad-portrait-dark.png' }
    ]
  },
  {
    id: 'login-responsive-comparison',
    title: 'Login Screen Responsive Comparison',
    subtitle: 'Testing Form Proportions from 1920px Desktop down to 320px Mobile',
    items: [
      { label: 'Desktop 1440x900 Light', file: 'screenshots/desktop/light/login-desktop-light.png' },
      { label: 'Desktop 1440x900 Dark', file: 'screenshots/desktop/dark/login-desktop-dark.png' },
      { label: 'iPad Portrait 820x1180 Light', file: 'screenshots/tablet/light/login-ipad-portrait-light.png' },
      { label: 'Standard Mobile 390x844 Light', file: 'screenshots/mobile/light/login-standard-mobile-light.png' },
      { label: 'Standard Mobile 390x844 Dark', file: 'screenshots/mobile/dark/login-standard-mobile-dark.png' },
      { label: 'Form Validation State', file: 'interactions/login/02_login_form_validation_state.png' }
    ]
  },
  {
    id: 'registration-responsive-comparison',
    title: 'Registration Screen Responsive Comparison',
    subtitle: 'Testing Student Signup Fields & Target Selection across Devices',
    items: [
      { label: 'Desktop 1440x900 Light', file: 'screenshots/desktop/light/register-desktop-light.png' },
      { label: 'Desktop 1440x900 Dark', file: 'screenshots/desktop/dark/register-desktop-dark.png' },
      { label: 'iPad Portrait 820x1180 Light', file: 'screenshots/tablet/light/register-ipad-portrait-light.png' },
      { label: 'Standard Mobile 390x844 Light', file: 'screenshots/mobile/light/register-standard-mobile-light.png' },
      { label: 'Narrow Mobile 320x568 Light', file: 'screenshots/mobile/light/register-narrow-mobile-light.png' },
      { label: 'Focused Field State', file: 'interactions/registration/01_register_focused_field.png' }
    ]
  },
  {
    id: 'pricing-responsive-comparison',
    title: 'Pricing & Membership Responsive Comparison',
    subtitle: '4 Duration Plans (1M, 3M, 6M, 12M) & Membership Selection Modal',
    items: [
      { label: 'Desktop 1440x900 4-Tiers', file: 'screenshots/desktop/light/pricing-desktop-light.png' },
      { label: 'Desktop Dark 1440x900', file: 'screenshots/desktop/dark/pricing-desktop-dark.png' },
      { label: 'iPad Portrait 820x1180', file: 'screenshots/tablet/light/pricing-ipad-portrait-light.png' },
      { label: 'Standard Mobile 390x844', file: 'screenshots/mobile/light/pricing-standard-mobile-light.png' },
      { label: 'Interactive Selection Modal', file: 'interactions/pricing/02_membership_selection_modal_open.png' },
      { label: 'Shared Inclusions Matrix', file: 'interactions/pricing/01_pricing_4_tiers_overview.png' }
    ]
  },
  {
    id: 'navigation-responsive-comparison',
    title: 'Navigation & Header Responsive Comparison',
    subtitle: 'Floating Pill Capsule, Scrolled Header, and Mobile Slide-in Drawer',
    items: [
      { label: 'Desktop Header Default', file: 'interactions/navigation/01_desktop_header_default.png' },
      { label: 'Desktop Header Scrolled State', file: 'interactions/navigation/02_desktop_header_scrolled.png' },
      { label: 'Mobile Header (Closed)', file: 'interactions/navigation/03_mobile_header_closed.png' },
      { label: 'Mobile Slide-in Drawer (Open)', file: 'interactions/navigation/04_mobile_drawer_open.png' },
      { label: 'Theme Toggle (Light State)', file: 'interactions/theme-toggle/01_theme_light_state.png' },
      { label: 'Theme Toggle (Dark State)', file: 'interactions/theme-toggle/02_theme_dark_state.png' }
    ]
  },
  {
    id: 'major-ui-problems',
    title: 'Visual Regression & Audit Observations',
    subtitle: 'Key Usability & Layout Inspection Points Identified During Audit',
    items: [
      { label: 'Narrow 320px Viewport — Stacking Check', file: 'screenshots/mobile/light/home-narrow-mobile-320x568-light-viewport.png' },
      { label: 'Mobile Drawer Action Stacking', file: 'interactions/navigation/04_mobile_drawer_open.png' },
      { label: 'Form Input Touch Target & Labels', file: 'interactions/login/01_login_focused_field.png' },
      { label: 'Interactive Modal Onboarding Step', file: 'interactions/pricing/02_membership_selection_modal_open.png' },
      { label: 'Pricing 4-Card 2x2 Grid on Tablet', file: 'screenshots/tablet/light/pricing-ipad-portrait-light.png' },
      { label: 'Footer Column Stack at Mobile', file: 'screenshots/mobile/light/footer-standard-mobile-light.png' }
    ]
  }
];

function generateHtml(sheet) {
  const cardsHtml = sheet.items.map(item => {
    const fullPath = path.join(AUDIT_ROOT, item.file);
    const dataUri = toBase64Image(fullPath);
    return `
      <div class="card">
        <div class="card-header">
          <span class="badge">${item.label}</span>
        </div>
        <div class="img-wrapper">
          ${dataUri ? `<img src="${dataUri}" alt="${item.label}" />` : `<div class="missing">Image Not Found: ${item.file}</div>`}
        </div>
      </div>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${sheet.title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    body { background-color: #F4F1EB; color: #211F1C; padding: 2.5rem; }
    .header { margin-bottom: 2rem; border-bottom: 2px solid #E5E0D9; padding-bottom: 1.25rem; }
    .title { font-size: 2rem; font-weight: 700; color: #211F1C; letter-spacing: -0.02em; margin-bottom: 0.35rem; }
    .subtitle { font-size: 1rem; color: #625A52; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.75rem; }
    .card { background: #FFFEFC; border: 1px solid #E5E0D9; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 14px rgba(33, 31, 28, 0.05); display: flex; flex-direction: column; }
    .card-header { padding: 0.85rem 1.25rem; background: #F8F7F4; border-bottom: 1px solid #E5E0D9; font-weight: 600; font-size: 0.9rem; }
    .badge { display: inline-block; background: #F8EEE9; color: #A9442F; padding: 0.25rem 0.65rem; border-radius: 6px; font-size: 0.82rem; }
    .img-wrapper { padding: 1rem; background: #FFFFFF; display: flex; align-items: center; justify-content: center; min-height: 280px; }
    img { max-width: 100%; max-height: 480px; object-fit: contain; border-radius: 8px; border: 1px solid #EFECE6; }
    .missing { color: #C24136; font-size: 0.85rem; padding: 2rem; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <h1 class="title">${sheet.title}</h1>
    <div class="subtitle">${sheet.subtitle}</div>
  </div>
  <div class="grid">
    ${cardsHtml}
  </div>
</body>
</html>`;
}

async function generateAllContactSheets() {
  console.log('=== GENERATING 11 VISUAL CONTACT SHEETS ===');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1800, height: 1600 });

  for (const sheet of SHEETS) {
    console.log(`Rendering Contact Sheet: ${sheet.id}...`);
    const html = generateHtml(sheet);
    await page.setContent(html, { waitUntil: 'load' });
    await new Promise(r => setTimeout(r, 600));

    const outFile = path.join(CONTACT_SHEETS_DIR, `${sheet.id}.png`);
    await page.screenshot({ path: outFile, fullPage: true });
    console.log(`✓ Saved: ${sheet.id}.png`);
  }

  await browser.close();
  console.log('=== ALL 11 CONTACT SHEETS GENERATED SUCCESSFULLY ===');
}

generateAllContactSheets().catch(err => {
  console.error('Contact Sheet Generation Error:', err);
  process.exit(1);
});

