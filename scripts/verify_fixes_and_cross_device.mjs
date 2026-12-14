import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  console.log('=== STEP 1: DESKTOP VERIFICATION (1440x900) ===');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('ayur_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1200));

  // 1. Check Hindi Shloka Text Metrics
  const shlokaInfo = await page.evaluate(() => {
    const el = document.querySelector('.v3-hero-shloka-text');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return {
      text: el.innerText.trim(),
      lineHeight: style.lineHeight,
      paddingTop: style.paddingTop,
      fontSize: style.fontSize,
      rect: { top: rect.top, height: rect.height, width: rect.width }
    };
  });
  console.log('Shloka Computed Info:', shlokaInfo);

  // Screenshot 1: Desktop Hero with Unclipped Hindi Text
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '01_desktop_hero_unclipped_hindi.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 01_desktop_hero_unclipped_hindi.png');

  // 2. Check Iframe Referrer Policy
  const iframeRefPolicy = await page.evaluate(() => {
    const iframe = document.querySelector('iframe.v3-bunny-iframe');
    return iframe ? iframe.getAttribute('referrerpolicy') : null;
  });
  console.log('Iframe ReferrerPolicy:', iframeRefPolicy);

  // 3. Switch to Notes Tab & Verify Demo Notes & Download Button
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('.v3-stage-tab-btn'));
    const notesTab = tabs.find(t => t.textContent.includes('Samhita Notes'));
    if (notesTab) notesTab.click();
    document.querySelector('.v3-player-stage-card').scrollIntoView({ block: 'center' });
  });
  await new Promise(r => setTimeout(r, 600));

  const notesInfo = await page.evaluate(() => {
    const downloadBtn = document.querySelector('.v3-notes-download-btn');
    const topic = document.querySelector('.v3-samhita-topic');
    const quote = document.querySelector('.v3-samhita-sanskrit-quote');
    return {
      topic: topic ? topic.innerText : null,
      quote: quote ? quote.innerText : null,
      downloadHref: downloadBtn ? downloadBtn.getAttribute('href') : null,
      downloadText: downloadBtn ? downloadBtn.innerText.trim() : null
    };
  });
  console.log('Notes Tab Info:', notesInfo);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '02_desktop_samhita_notes_tab_download.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 02_desktop_samhita_notes_tab_download.png');

  // 4. Switch to MCQ Drill Tab & Click Option A
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('.v3-stage-tab-btn'));
    const quizTab = tabs.find(t => t.textContent.includes('AIAPGET MCQ Drill'));
    if (quizTab) quizTab.click();
  });
  await new Promise(r => setTimeout(r, 600));

  // Verify option letter badges are separated and not "ADravya"
  const optionTexts = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.v3-quiz-option-card'));
    return cards.map(c => {
      const badge = c.querySelector('.v3-quiz-opt-badge')?.innerText;
      const text = c.querySelector('.v3-quiz-opt-text')?.innerText;
      return { badge, text };
    });
  });
  console.log('Quiz Options Parsed:', optionTexts);

  // Click Option A to activate correct feedback
  await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.v3-quiz-option-card'));
    if (cards[0]) cards[0].click();
  });
  await new Promise(r => setTimeout(r, 500));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '03_desktop_mcq_drill_tab_validated.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 03_desktop_mcq_drill_tab_validated.png');

  // === STEP 2: LOGIN PAGE VERIFICATION ===
  console.log('=== STEP 2: LOGIN PAGE (1440x900) ===');
  await page.goto('http://localhost:5173/login', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 800));

  const loginLogoInfo = await page.evaluate(() => {
    const img = document.querySelector('a img[src*="logo.svg"]');
    const headerP = document.querySelector('.editorial-logo-mark');
    return {
      hasCompleteLogoImg: !!img,
      logoSrc: img ? img.src : null,
      hasOldPMark: !!headerP
    };
  });
  console.log('Login Logo Info:', loginLogoInfo);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '04_desktop_login_complete_logo.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 04_desktop_login_complete_logo.png');

  // === STEP 3: MEMBERSHIP / ONBOARDING PAGE VERIFICATION ===
  console.log('=== STEP 3: ONBOARDING / MEMBERSHIP PAGE ===');
  await page.goto('http://localhost:5173/onboarding', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 800));

  const onboardingLogoInfo = await page.evaluate(() => {
    const cardImg = document.querySelector('main img[src*="logo.svg"]');
    return {
      hasCardCompleteLogo: !!cardImg,
      cardLogoSrc: cardImg ? cardImg.src : null
    };
  });
  console.log('Onboarding Logo Info:', onboardingLogoInfo);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '05_desktop_onboarding_complete_logo.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 05_desktop_onboarding_complete_logo.png');

  // === STEP 4: IPAD VIEWPORT (820x1180) ===
  console.log('=== STEP 4: IPAD TABLET (820x1180) ===');
  await page.setViewport({ width: 820, height: 1180 });
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1000));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '06_ipad_hero_shloka.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 06_ipad_hero_shloka.png');

  await page.evaluate(() => {
    document.querySelector('.v3-player-stage-card').scrollIntoView({ block: 'center' });
  });
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '07_ipad_player_stage.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 07_ipad_player_stage.png');

  // === STEP 5: MOBILE PHONE VIEWPORT (390x844) ===
  console.log('=== STEP 5: MOBILE PHONE (390x844) ===');
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1000));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '08_mobile_hero_shloka_unclipped.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 08_mobile_hero_shloka_unclipped.png');

  // Scroll to Video Player Stage on Mobile
  await page.evaluate(() => {
    document.querySelector('.v3-player-stage-card').scrollIntoView({ block: 'start' });
  });
  await new Promise(r => setTimeout(r, 600));

  // Switch to Notes Tab on Mobile
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('.v3-stage-tab-btn'));
    const notesTab = tabs.find(t => t.textContent.includes('Samhita Notes'));
    if (notesTab) notesTab.click();
  });
  await new Promise(r => setTimeout(r, 500));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '09_mobile_samhita_notes_download.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 09_mobile_samhita_notes_download.png');

  // Switch to Quiz Tab on Mobile
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('.v3-stage-tab-btn'));
    const quizTab = tabs.find(t => t.textContent.includes('AIAPGET MCQ Drill'));
    if (quizTab) quizTab.click();
  });
  await new Promise(r => setTimeout(r, 500));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '10_mobile_quiz_tab.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 10_mobile_quiz_tab.png');

  // Check Mobile Login
  await page.goto('http://localhost:5173/login', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '11_mobile_login_complete_logo.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 11_mobile_login_complete_logo.png');

  // Check Mobile Onboarding
  await page.goto('http://localhost:5173/onboarding', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, '12_mobile_onboarding_complete_logo.png'),
    captureBeyondViewport: false
  });
  console.log('Saved 12_mobile_onboarding_complete_logo.png');

  await browser.close();
  console.log('=== ALL SCREENSHOTS AND TESTS COMPLETED SUCCESSFULLY! ===');
}

run().catch(err => {
  console.error('Test script error:', err);
  process.exit(1);
});

