import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testClickNewTab() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  const html = `
    <!DOCTYPE html>
    <html>
      <head><title>Preview Test</title></head>
      <body>
        <a id="watch-btn" href="https://iframe.mediadelivery.net/embed/330113/58d65542-883a-4fdb-971f-51bc7eea7581?autoplay=false" target="_blank" rel="noreferrer noopener">
          Watch Lecture
        </a>
      </body>
    </html>
  `;

  await page.goto('http://127.0.0.1:3001');
  await page.setContent(html);

  const [newPage] = await Promise.all([
    new Promise(resolve => browser.once('targetcreated', target => resolve(target.page()))),
    page.click('#watch-btn')
  ]);

  await new Promise(r => setTimeout(r, 4000));

  console.log('New page URL:', newPage.url());
  console.log('New page Title:', await newPage.title());
  const bodySnippet = await newPage.evaluate(() => document.body.innerText.slice(0, 100));
  console.log('New page Body snippet:', bodySnippet.replace(/\s+/g, ' '));
  const hasVideo = await newPage.$('video');
  console.log('Video element exists in new tab:', !!hasVideo);

  await newPage.screenshot({ path: 'localhost_screenshots/test_noreferrer_click.png' });
  console.log('Saved screenshot of new tab to localhost_screenshots/test_noreferrer_click.png');

  await browser.close();
}

testClickNewTab().catch(console.error);
