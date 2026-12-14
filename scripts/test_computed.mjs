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

  await page.goto('http://localhost:5173/#/admin/login', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1000));
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find(x => x.textContent.includes('Super Admin'));
    if (b) b.click();
    const sub = document.querySelector('button[type="submit"]') || btns.find(x => x.textContent.includes('Enter Administration'));
    if (sub) sub.click();
  });
  await new Promise(r => setTimeout(r, 2000));

  await page.goto('http://localhost:5173/#/admin', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));

  const res = await page.evaluate(() => {
    const card = Array.from(document.querySelectorAll('.admin-card')).find(c => c.textContent.includes('Membership Distribution'));
    if (!card) return 'card not found';
    const body = card.querySelector('.admin-card-body');
    if (!body) return 'body not found';
    const cs = window.getComputedStyle(body);
    const cardCs = window.getComputedStyle(card);
    const header = card.querySelector('.admin-card-header');
    const headerCs = header ? window.getComputedStyle(header) : null;
    return {
      bodyPadding: cs.padding,
      bodyPaddingLeft: cs.paddingLeft,
      bodyPaddingTop: cs.paddingTop,
      bodyMargin: cs.margin,
      cardPadding: cardCs.padding,
      headerPadding: headerCs ? headerCs.padding : null,
      outerHTML: body.outerHTML.slice(0, 300)
    };
  });
  console.log('RESULT:', res);
  await browser.close();
})();

