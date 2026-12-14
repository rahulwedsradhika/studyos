import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const consoleLogs = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on('console', msg => consoleLogs.push({ type: msg.type(), text: msg.text() }));
  page.on('pageerror', err => pageErrors.push(err.toString()));
  page.on('requestfailed', req => failedRequests.push({ url: req.url(), failure: req.failure() }));

  console.log('Navigating to http://localhost:3001/#/login...');
  try {
    await page.goto('http://localhost:3001/#/login', { waitUntil: 'networkidle2', timeout: 15000 });
  } catch (e) {
    console.log('Goto error/timeout:', e.message);
  }

  await new Promise(r => setTimeout(r, 2000));

  const content = await page.evaluate(() => {
    return {
      title: document.title,
      bodyText: document.body.innerText.slice(0, 500),
      rootChildren: document.getElementById('root')?.innerHTML?.slice(0, 500) || 'no root or empty',
      url: window.location.href
    };
  });

  console.log('Page content:', content);
  console.log('Console logs:', consoleLogs);
  console.log('Page errors:', pageErrors);
  console.log('Failed requests:', failedRequests);

  await page.screenshot({ path: 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b\\port3001_login_debug.png' });

  await browser.close();
})();
