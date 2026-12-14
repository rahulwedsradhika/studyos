import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function findRule() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:3001/#/student', { waitUntil: 'networkidle2' });

  const ruleInfo = await page.evaluate(() => {
    const card = document.querySelector('.box.bh');
    if (!card) return 'No .box.bh found';

    const sheets = Array.from(document.styleSheets);
    const matchingRules = [];

    sheets.forEach(sheet => {
      try {
        const rules = Array.from(sheet.cssRules || []);
        rules.forEach(rule => {
          if (rule.selectorText && card.matches(rule.selectorText)) {
            if (rule.style.height || rule.style.maxHeight || rule.style.overflow) {
              matchingRules.push({
                selector: rule.selectorText,
                height: rule.style.height,
                maxHeight: rule.style.maxHeight,
                overflow: rule.style.overflow,
                sheetHref: sheet.href
              });
            }
          }
        });
      } catch (e) {}
    });

    return {
      computedHeight: window.getComputedStyle(card).height,
      computedOverflow: window.getComputedStyle(card).overflow,
      matchingRules
    };
  });

  console.log('--- MATCHING CSS RULES FOR .box.bh ---');
  console.log(JSON.stringify(ruleInfo, null, 2));

  await browser.close();
}

findRule().catch(console.error);
