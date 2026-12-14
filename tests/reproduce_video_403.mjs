import puppeteer from 'puppeteer-core';
import fs from 'fs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function inspectEnvironment(url, envName) {
  console.log(`\n======================================================`);
  console.log(`TESTING ENVIRONMENT: ${envName} -> ${url}`);
  console.log(`======================================================`);

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  const networkLog = [];

  page.on('request', req => {
    const reqUrl = req.url();
    if (reqUrl.includes('mediadelivery.net') || reqUrl.includes('b-cdn.net') || reqUrl.includes('chapter') || reqUrl.includes('video')) {
      networkLog.push({
        type: 'REQ',
        url: reqUrl,
        resourceType: req.resourceType(),
        headers: req.headers()
      });
    }
  });

  page.on('response', async res => {
    const resUrl = res.url();
    if (resUrl.includes('mediadelivery.net') || resUrl.includes('b-cdn.net') || resUrl.includes('chapter') || resUrl.includes('video')) {
      let bodySnippet = '';
      try {
        const text = await res.text();
        if (text.includes('403') || res.status() === 403) {
          bodySnippet = text.slice(0, 200).replace(/\s+/g, ' ');
        }
      } catch (e) {}

      networkLog.push({
        type: 'RES',
        url: resUrl,
        status: res.status(),
        statusText: res.statusText(),
        headers: res.headers(),
        bodySnippet
      });
    }
  });

  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 4000));

    // Check iframe
    const frames = page.frames();
    console.log(`Found ${frames.length} frames on page.`);
    for (const f of frames) {
      if (f !== page.mainFrame()) {
        try {
          const iframeTitle = await f.title();
          const iframeH1 = await f.$eval('h1', el => el.textContent).catch(() => '');
          console.log(`Subframe URL: ${f.url()}`);
          console.log(`Subframe Title: "${iframeTitle}", H1: "${iframeH1}"`);
        } catch (e) {
          console.log(`Could not access subframe DOM: ${e.message}`);
        }
      }
    }

    // Save screenshot
    const screenshotPath = `localhost_screenshots/video_${envName}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`Saved screenshot to ${screenshotPath}`);

  } catch (err) {
    console.error(`Error loading ${url}: ${err.message}`);
  } finally {
    await browser.close();
  }

  // Filter and display relevant requests/responses
  console.log(`\nRelevant Network Events for ${envName}:`);
  for (const item of networkLog) {
    if (item.type === 'REQ') {
      console.log(`-> REQ [${item.resourceType}] ${item.url}`);
      console.log(`   Referer: ${item.headers['referer'] || 'NONE'}, Sec-Fetch-Site: ${item.headers['sec-fetch-site']}`);
    } else {
      console.log(`<- RES [${item.status}] ${item.url} ${item.bodySnippet ? `| Snippet: ${item.bodySnippet}` : ''}`);
    }
  }

  return networkLog;
}

async function runAll() {
  const chapterId = '6a3d2ef413a04e45e2732c6a';
  const envs = [
    { name: 'localhost_3001', url: `http://localhost:3001/#/student/chapter-details/${chapterId}` },
    { name: '127_0_0_1_3001', url: `http://127.0.0.1:3001/#/student/chapter-details/${chapterId}` },
    { name: 'lan_ip_3001', url: `http://10.62.253.232:3001/#/student/chapter-details/${chapterId}` },
    { name: 'preview_tunnel', url: `https://magic-reggae-unto-imagine.trycloudflare.com/#/student/chapter-details/${chapterId}` }
  ];

  for (const env of envs) {
    await inspectEnvironment(env.url, env.name);
  }
}

runAll().catch(console.error);
