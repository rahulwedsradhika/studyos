import puppeteer from 'puppeteer-core';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  console.log('Navigating to tunnel...');
  try {
    await page.goto('https://mile-mitchell-baby-dan.trycloudflare.com/#/student/chapter-details/6a3d2ef413a04e45e2732c6a', { 
      waitUntil: 'domcontentloaded', 
      timeout: 30000 
    });
    console.log('Page loaded! Title:', await page.title());
    
    const watchBtn = await page.$('#watch-lecture-btn');
    if (watchBtn) {
      const href = await page.evaluate(el => el.getAttribute('href'), watchBtn);
      const target = await page.evaluate(el => el.getAttribute('target'), watchBtn);
      const rel = await page.evaluate(el => el.getAttribute('rel'), watchBtn);
      console.log('Watch button attrs:', { href, target, rel });

      const [newPage] = await Promise.all([
        new Promise(resolve => browser.once('targetcreated', target => resolve(target.page()))),
        page.click('#watch-lecture-btn')
      ]);
      await new Promise(r => setTimeout(r, 5000));
      console.log('Opened new tab URL:', newPage.url());
      console.log('Opened new tab Title:', await newPage.title());
      const bodyText = await newPage.evaluate(() => document.body.innerText.slice(0, 300));
      console.log('Opened new tab Body excerpt:', bodyText);
    } else {
      console.log('Watch button NOT found!');
    }
  } catch (err) {
    console.error('Error encountered:', err.message);
  } finally {
    await browser.close();
  }
})();
