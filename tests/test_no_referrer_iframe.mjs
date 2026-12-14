import puppeteer from 'puppeteer-core';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' });
  
  // Notice NO meta referrer in head!
  const testHtml = `
    <!DOCTYPE html>
    <html>
      <head><title>Test</title></head>
      <body>
        <iframe 
          id="test-frame"
          src="https://iframe.mediadelivery.net/embed/330113/58d65542-883a-4fdb-971f-51bc7eea7581?autoplay=false" 
          referrerpolicy="no-referrer"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
          allowfullscreen="true">
        </iframe>
      </body>
    </html>
  `;
  await page.setContent(testHtml);
  await new Promise(r => setTimeout(r, 3500));

  const frame = page.frames().find(f => f.url().includes('58d65542-883a-4fdb-971f-51bc7eea7581'));
  if (frame) {
    const bodyText = await frame.evaluate(() => document.body.innerText.slice(0, 300));
    const has403 = bodyText.includes('403') || bodyText.includes('Forbidden') || bodyText.includes('Access Denied');
    console.log(`Frame only referrerpolicy="no-referrer" -> Has 403: ${has403} | Snippet: ${bodyText.replace(/\s+/g, ' ')}`);
  } else {
    console.log('Frame not found!');
  }

  await browser.close();
})();
