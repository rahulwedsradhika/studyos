import puppeteer from 'puppeteer-core';
import fs from 'fs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body, html { margin: 0; padding: 0; width: 100%; height: 100%; background: #fff; }
    .grid { display: flex; flex-direction: column; width: 100vw; height: 100vh; }
    .row { display: flex; flex: 1; }
    .box { flex: 1; margin: 10px; position: relative; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    .p1 { width: 100%; height: 100%; background-color: #faf9f6; filter: url(#paper1); }
    .p2 { width: 100%; height: 100%; background-color: #fcfbf9; filter: url(#paper2); }
    .p3 { width: 100%; height: 100%; background-color: #f7f6f2; filter: url(#paper3); }
    .label { position: absolute; top: 10px; left: 10px; background: rgba(0,0,0,0.7); color: white; padding: 4px 8px; font-family: sans-serif; font-size: 12px; border-radius: 4px; }
  </style>
</head>
<body>
  <svg width="0" height="0" style="position:absolute">
    <!-- Variant 1: Medium crumpled folds -->
    <filter id="paper1">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="5" result="noise" />
      <feDiffuseLighting in="noise" lighting-color="#ffffff" surfaceScale="3.2" result="light">
        <feDistantLight azimuth="45" elevation="60" />
      </feDiffuseLighting>
      <feBlend mode="multiply" in="SourceGraphic" in2="light" />
    </filter>

    <!-- Variant 2: Pronounced crumpled paper wrinkles -->
    <filter id="paper2">
      <feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves="6" result="noise" />
      <feDiffuseLighting in="noise" lighting-color="#fffdfa" surfaceScale="4.5" result="light">
        <feDistantLight azimuth="55" elevation="52" />
      </feDiffuseLighting>
      <feBlend mode="multiply" in="SourceGraphic" in2="light" />
    </filter>

    <!-- Variant 3: Layered sharp creases + fiber grain -->
    <filter id="paper3">
      <feTurbulence type="turbulence" baseFrequency="0.006 0.009" numOctaves="4" result="folds" />
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="grain" />
      <feComposite in="folds" in2="grain" operator="arithmetic" k1="0.5" k2="0.6" k3="0.4" k4="0" result="combined" />
      <feDiffuseLighting in="combined" lighting-color="#ffffff" surfaceScale="3.8" result="light">
        <feDistantLight azimuth="40" elevation="55" />
      </feDiffuseLighting>
      <feBlend mode="multiply" in="SourceGraphic" in2="light" />
    </filter>
  </svg>
  <div class="grid">
    <div class="row">
      <div class="box"><div class="p1"></div><div class="label">Variant 1: Medium Crumpled Folds</div></div>
      <div class="box"><div class="p2"></div><div class="label">Variant 2: Pronounced Wrinkles</div></div>
      <div class="box"><div class="p3"></div><div class="label">Variant 3: Sharp Creases + Grain</div></div>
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
  await page.screenshot({ path: 'localhost_screenshots/test_paper_variants.png' });
  await browser.close();
  console.log('Saved test_paper_variants.png');
}

test();

