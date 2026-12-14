import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const targetUrl = 'https://pratyakshayurveda.in/#/student';
const outDir = 'reference/original-student-dashboard';

fs.mkdirSync(outDir, { recursive: true });

async function inspectStudentRoute() {
  console.log(`Launching Chrome to inspect: ${targetUrl}...`);
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const networkRequests = [];
  const consoleLogs = [];

  page.on('request', req => {
    networkRequests.push({
      url: req.url(),
      method: req.method(),
      resourceType: req.resourceType()
    });
  });

  page.on('console', msg => {
    consoleLogs.push({
      type: msg.type(),
      text: msg.text()
    });
  });

  console.log(`Navigating to ${targetUrl}...`);
  await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 30000 });
  
  // Wait a few seconds for Angular app / routing to settle
  await new Promise(r => setTimeout(r, 4000));

  const finalUrl = page.url();
  console.log(`Final URL after initialization: ${finalUrl}`);

  // Take desktop screenshot
  const desktopScreenshotPath = path.join(outDir, 'original_student_desktop.png');
  await page.screenshot({ path: desktopScreenshotPath, fullPage: true });
  console.log(`Desktop screenshot saved to ${desktopScreenshotPath}`);

  // Get full DOM HTML
  const htmlContent = await page.content();
  fs.writeFileSync(path.join(outDir, 'original_student_dom.html'), htmlContent, 'utf-8');

  // Inspect page title and body text
  const title = await page.title();
  const bodyText = await page.evaluate(() => document.body.innerText);

  // Take mobile screenshot
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await new Promise(r => setTimeout(r, 1000));
  const mobileScreenshotPath = path.join(outDir, 'original_student_mobile.png');
  await page.screenshot({ path: mobileScreenshotPath, fullPage: true });
  console.log(`Mobile screenshot saved to ${mobileScreenshotPath}`);

  // Save network and console logs
  fs.writeFileSync(path.join(outDir, 'network_requests.json'), JSON.stringify(networkRequests, null, 2), 'utf-8');
  fs.writeFileSync(path.join(outDir, 'console_logs.json'), JSON.stringify(consoleLogs, null, 2), 'utf-8');

  // Inspect DOM elements and Angular components
  const domSummary = await page.evaluate(() => {
    function getStructure(node, depth = 0) {
      if (depth > 6) return null;
      if (!node) return null;
      const tag = node.tagName ? node.tagName.toLowerCase() : '';
      if (!tag) return null;
      const id = node.id ? `#${node.id}` : '';
      const cls = node.className && typeof node.className === 'string' ? `.${node.className.trim().split(/\s+/).join('.')}` : '';
      const children = Array.from(node.children).map(c => getStructure(c, depth + 1)).filter(Boolean);
      return { tag, id, cls, children };
    }
    return {
      rootAppTag: document.querySelector('app-root') ? 'app-root' : null,
      appRootHtml: document.querySelector('app-root')?.innerHTML?.slice(0, 2000),
      structure: getStructure(document.querySelector('app-root') || document.body)
    };
  });
  fs.writeFileSync(path.join(outDir, 'dom_summary.json'), JSON.stringify(domSummary, null, 2), 'utf-8');

  console.log(`\n--- INSPECTION SUMMARY ---`);
  console.log(`Initial URL: ${targetUrl}`);
  console.log(`Final URL: ${finalUrl}`);
  console.log(`Page Title: ${title}`);
  console.log(`Body text snippet (first 300 chars):\n${bodyText.slice(0, 300)}...`);

  await browser.close();
}

inspectStudentRoute().catch(err => {
  console.error('Inspection failed:', err);
});

