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

  // Toggle to light mode if currently dark mode
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    document.body.setAttribute('data-theme', 'light');
    localStorage.setItem('ayur_admin_theme', 'light');
    localStorage.setItem('theme', 'light');
  });
  await new Promise(r => setTimeout(r, 500));

  // Screenshot specifically the membership distribution card
  const cards = await page.$$('.admin-card');
  for (const c of cards) {
    const text = await page.evaluate(el => el.textContent, c);
    if (text.includes('Membership Distribution')) {
      const p = 'C:\\Users\\targe\\.gemini\\antigravity\\brain\\3ce3475c-58dc-4a06-8bc7-6c64935ae45b\\membership_card_light_now.png';
      await c.screenshot({ path: p });
      console.log('Saved to:', p);
      break;
    }
  }

  await browser.close();
})();

