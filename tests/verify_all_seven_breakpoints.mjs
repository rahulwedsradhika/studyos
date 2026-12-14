import puppeteer from 'puppeteer-core';

const BASE_URL = 'http://127.0.0.1:5173';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const viewports = [
  { width: 360, height: 800, name: 'Mobile Android (360x800)' },
  { width: 390, height: 844, name: 'Mobile iPhone (390x844)' },
  { width: 768, height: 1024, name: 'Tablet Portrait (768x1024)' },
  { width: 820, height: 1180, name: 'iPad Air Portrait (820x1180)' },
  { width: 1024, height: 768, name: 'Tablet Landscape (1024x768)' },
  { width: 1440, height: 900, name: 'Desktop Laptop (1440x900)' },
  { width: 1920, height: 1080, name: 'Desktop Full HD (1920x1080)' }
];

function assert(condition, message) {
  if (!condition) {
    console.error(`  ❌ FAIL: ${message}`);
    throw new Error(message);
  } else {
    console.log(`  ✅ PASS: ${message}`);
  }
}

async function runBreakpointsTest() {
  console.log('🏛️  Testing All 7 Breakpoints for Responsiveness, Layout Geometry & Zero Overflow...\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const testRoutes = ['/#/', '/#/courses', '/#/tests', '/#/performance', '/#/tasks', '/#/profile', '/#/settings'];

  for (const vp of viewports) {
    console.log(`\n--- Viewport: ${vp.name} ---`);
    await page.setViewport({ width: vp.width, height: vp.height });

    for (const r of testRoutes) {
      await page.goto(`${BASE_URL}${r}`, { waitUntil: 'networkidle0' });
      await new Promise(res => setTimeout(res, 300));

      const layout = await page.evaluate(() => {
        const bodyWidth = document.documentElement.clientWidth;
        const scrollWidth = document.documentElement.scrollWidth;
        const sidebar = document.querySelector('.app-shell-sidebar');
        const main = document.querySelector('.app-shell-main');

        let overlap = false;
        if (sidebar && main) {
          const sRect = sidebar.getBoundingClientRect();
          const mRect = main.getBoundingClientRect();
          if (sRect.width > 0 && mRect.left < sRect.right - 1) {
            overlap = true;
          }
        }

        return {
          bodyWidth,
          scrollWidth,
          hasHorizontalOverflow: scrollWidth > bodyWidth + 2,
          overlap
        };
      });

      assert(!layout.hasHorizontalOverflow, `${r} has no horizontal overflow (body: ${layout.bodyWidth}px, scroll: ${layout.scrollWidth}px)`);
      assert(!layout.overlap, `${r} has zero content/sidebar overlap`);
    }
  }

  await browser.close();
  console.log('\n======================================================');
  console.log('✅ ALL 7 BREAKPOINTS PASSED 100% CLEANLY!');
  console.log('======================================================\n');
}

runBreakpointsTest().catch(err => {
  console.error('Breakpoints suite failed:', err);
  process.exit(1);
});

