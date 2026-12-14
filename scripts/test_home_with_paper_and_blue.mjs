import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body, html { margin: 0; padding: 0; width: 100%; height: 100%; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .bg {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      background-color: #faf9f6;
      filter: url(#paper-light);
      transform: translateZ(0);
    }
    .content {
      position: relative;
      z-index: 1;
      padding: 2rem;
      text-align: center;
    }
    .header-pill {
      display: inline-flex;
      align-items: center;
      gap: 1.5rem;
      padding: 0.75rem 2rem;
      border-radius: 9999px;
      background: rgba(252, 216, 46, 0.94);
      border: 1px solid rgba(217, 119, 6, 0.35);
      box-shadow: 0 14px 40px rgba(180, 83, 9, 0.16);
      margin-top: 1rem;
    }
    .btn-blue {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: #1e40af;
      color: #fff;
      font-weight: 600;
      padding: 0.7rem 1.6rem;
      border-radius: 9999px;
      border: none;
      box-shadow: 0 4px 18px rgba(30, 64, 175, 0.35);
      cursor: pointer;
      font-size: 15px;
    }
    h1 { font-size: 42px; margin-top: 3rem; color: #1e293b; }
    p { color: #475569; max-width: 600px; margin: 1rem auto; line-height: 1.6; }
  </style>
</head>
<body>
  <svg width="0" height="0" style="position:absolute">
    <filter id="paper-light">
      <feTurbulence type="fractalNoise" baseFrequency="0.011 0.016" numOctaves="5" result="noise" />
      <feDiffuseLighting in="noise" lighting-color="#ffffff" surfaceScale="3.0" result="light">
        <feDistantLight azimuth="48" elevation="56" />
      </feDiffuseLighting>
      <feBlend mode="multiply" in="SourceGraphic" in2="light" />
    </filter>
  </svg>
  <div class="bg"></div>
  <div class="content">
    <div class="header-pill">
      <span style="font-weight: bold; color: #1a1816">PRATYAKSH AYURVEDA</span>
      <span style="color: #1a1816">Home</span>
      <span style="color: #1a1816">Platform</span>
      <span style="color: #1a1816">Memberships</span>
      <button class="btn-blue">Get Started &rarr;</button>
    </div>

    <h1>Classical Ayurveda Wisdom.<br>Engineered for the Modern Scholar.</h1>
    <p>A dedicated digital sanctuary for BAMS scholars and AIAPGET aspirants with authentic crumpled paper white background and royal blue buttons.</p>

    <div style="margin-top: 2rem;">
      <button class="btn-blue" style="padding: 0.85rem 2rem; font-size: 16px;">Explore Memberships &rarr;</button>
    </div>
  </div>
</body>
</html>
`;

async function test() {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.setContent(html);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'localhost_screenshots/test_home_paper_blue.png' });
  await browser.close();
  console.log('Saved test_home_paper_blue.png');
}

test();

