import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const img1 = 'file:///C:/Users/targe/.gemini/antigravity/brain/3ce3475c-58dc-4a06-8bc7-6c64935ae45b/.user_uploaded/media_1794619481683_b43270e2.png';
const img2 = 'file:///C:/Users/targe/.gemini/antigravity/brain/3ce3475c-58dc-4a06-8bc7-6c64935ae45b/.user_uploaded/media_1794619481684_dbaed67b.png';

async function sample() {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: 'new' });
  const page = await browser.newPage();

  for (const [name, url] of [['Navy Blue', img1], ['Yellow', img2]]) {
    await page.goto(url);
    const color = await page.evaluate(() => {
      const img = document.querySelector('img');
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 100;
      canvas.height = img.naturalHeight || 100;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const pixel = ctx.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data;
      const hex = '#' + [pixel[0], pixel[1], pixel[2]].map(x => x.toString(16).padStart(2, '0')).join('');
      return { rgb: `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`, hex };
    });
    console.log(`${name}:`, color);
  }

  await browser.close();
}

sample();

