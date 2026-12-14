import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TARGET_JPG = 'C:\\Users\\targe\\Downloads\\pratyakshayurveda\\public\\assets\\website-assets\\img\\shloka-banner.jpg';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 260, deviceScaleFactor: 2 });
  
  await page.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Devanagari:wght@700;800;900&display=swap" rel="stylesheet">
      <style>
        body {
          margin: 0;
          padding: 0;
          background: #FFFDF9;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 260px;
          overflow: hidden;
        }
        .banner-card {
          width: 860px;
          height: 220px;
          background: #FDFBF7;
          border: 1.5px solid rgba(217, 119, 6, 0.35);
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 20px rgba(180, 83, 9, 0.08);
          box-sizing: border-box;
          padding: 18px 24px;
        }
        .pretitle {
          font-size: 14px;
          font-weight: 800;
          letter-spacing: 0.18em;
          color: #D97706;
          text-transform: uppercase;
          margin-bottom: 8px;
        }
        .shloka {
          font-family: 'Noto Serif Devanagari', Georgia, serif;
          font-size: 38px;
          font-weight: 800;
          color: #78350F;
          line-height: 1.6;
          padding-top: 10px;
          letter-spacing: 0.02em;
          white-space: nowrap;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="banner-card">
        <div class="pretitle">THE FUTURE OF AYURVEDA IS</div>
        <div class="shloka">तिष्ठत्युपरि युक्तिज्ञो द्रव्यज्ञानवतां सदा ॥</div>
      </div>
    </body>
    </html>
  `, { waitUntil: 'networkidle0' });

  // Wait for Google Font to load
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 600));

  const card = await page.$('.banner-card');
  if (card) {
    await card.screenshot({ path: TARGET_JPG, type: 'jpeg', quality: 95 });
    console.log('Saved updated clean shloka-banner.jpg with full unclipped headroom!');
  }

  await browser.close();
}

run().catch(console.error);

