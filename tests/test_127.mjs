import puppeteer from 'puppeteer-core';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://127.0.0.1:3001/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { waitUntil: 'networkidle2' });
  await page.waitForSelector('iframe', { timeout: 10000 }).catch(e => console.log('Iframe not found:', e.message));
  const iframes = await page.$$('iframe');
  console.log('Iframes count:', iframes.length);
  for (const iframe of iframes) {
    const src = await page.evaluate(el => el.src, iframe);
    console.log('Iframe src:', src);
  }
  const frames = page.frames();
  for (const f of frames) {
    if (f !== page.mainFrame()) {
      console.log('Subframe URL:', f.url(), 'Title:', await f.title().catch(() => ''));
    }
  }
  await page.screenshot({ path: 'localhost_screenshots/video_127_0_0_1_verified.png' });
  await browser.close();
}

main().catch(console.error);

