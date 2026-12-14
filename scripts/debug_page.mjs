import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function debugPracticeMode() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.goto('http://127.0.0.1:5173/#/student/quiz-practice/6440dfbc632c6415afe69bc0');
  await new Promise(r => setTimeout(r, 2500));

  const bodyText = await page.$eval('body', el => el.innerText);
  console.log('Practice Mode Body text:\n', bodyText);

  await browser.close();
}

debugPracticeMode();
