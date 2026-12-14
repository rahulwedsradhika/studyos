import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body, html { margin: 0; padding: 0; width: 100%; height: 100%; background: #111; }
    .grid { display: flex; width: 100vw; height: 100vh; }
    .box { flex: 1; margin: 15px; position: relative; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.4); }
    .dark1 { width: 100%; height: 100%; background-color: #17181c; filter: url(#paper-dark1); }
    .dark2 { width: 100%; height: 100%; background-color: #131416; filter: url(#paper-dark2); }
  </style>
</head>
<body>
  <svg width="0" height="0" style="position:absolute">
    <filter id="paper-dark1">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="5" result="noise" />
      <feDiffuseLighting in="noise" lighting-color="#4a4d56" surfaceScale="2.8" result="light">
        <feDistantLight azimuth="45" elevation="60" />
      </feDiffuseLighting>
      <feBlend mode="screen" in="SourceGraphic" in2="light" />
    </filter>
    <filter id="paper-dark2">
      <feTurbulence type="fractalNoise" baseFrequency="0.009 0.015" numOctaves="5" result="noise" />
      <feDiffuseLighting in="noise" lighting-color="#3c3f47" surfaceScale="3.4" result="light">
        <feDistantLight azimuth="50" elevation="55" />
      </feDiffuseLighting>
      <feBlend mode="screen" in="SourceGraphic" in2="light" />
    </filter>
  </svg>
  <div class="grid">
    <div class="box"><div class="dark1"></div></div>
    <div class="box"><div class="dark2"></div></div>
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
  await page.screenshot({ path: 'localhost_screenshots/test_dark_paper.png' });
  await browser.close();
  console.log('Saved test_dark_paper.png');
}

test();

