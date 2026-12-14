import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testNoReferrer() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  // Create an HTML page on http://127.0.0.1:3001 that embeds the iframe with referrerpolicy="no-referrer"
  const html = `
    <!DOCTYPE html>
    <html>
      <head><title>Test No Referrer</title></head>
      <body>
        <h1>Testing iframe with referrerpolicy="no-referrer"</h1>
        <iframe 
          id="player"
          src="https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?autoplay=false"
          referrerpolicy="no-referrer"
          width="800"
          height="450"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
          allowfullscreen="true">
        </iframe>
      </body>
    </html>
  `;

  // Serve this test page or set content
  await page.goto('http://127.0.0.1:3001');
  await page.setContent(html);

  await new Promise(r => setTimeout(r, 5000));

  const frames = page.frames();
  console.log(`Total frames: ${frames.length}`);
  for (const f of frames) {
    if (f !== page.mainFrame()) {
      console.log('Subframe URL:', f.url());
      console.log('Subframe Title:', await f.title().catch(() => ''));
      const videoTag = await f.$('video');
      console.log('Video tag exists in iframe:', !!videoTag);
      if (videoTag) {
        const videoSrc = await f.evaluate(v => v.src || v.currentSrc, videoTag);
        console.log('Video tag src:', videoSrc);
      }
    }
  }

  await page.screenshot({ path: 'localhost_screenshots/test_no_referrer.png' });
  console.log('Saved screenshot to localhost_screenshots/test_no_referrer.png');

  await browser.close();
}

testNoReferrer().catch(console.error);

