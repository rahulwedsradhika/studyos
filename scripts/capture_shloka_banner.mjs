import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    const el = document.querySelector('.v3-shloka-banner-wrapper');
    if (el) el.scrollIntoView({ block: 'center' });
  });
  await new Promise(r => setTimeout(r, 600));
  const el = await page.$('.v3-shloka-banner-wrapper');
  if (el) {
    await el.screenshot({ path: path.join(ARTIFACT_DIR, 'shloka_banner_current.png') });
    console.log('Saved shloka_banner_current.png');
  } else {
    console.log('Element .v3-shloka-banner-wrapper not found');
  }
  await browser.close();
}

run();

