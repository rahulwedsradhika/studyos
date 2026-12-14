import puppeteer from 'puppeteer-core';

const BASE_URL = 'http://127.0.0.1:5173';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function assert(condition, message) {
  if (!condition) {
    console.error(`  ❌ FAIL: ${message}`);
    throw new Error(message);
  } else {
    console.log(`  ✅ PASS: ${message}`);
  }
}

async function runCompleteStudentSuite() {
  console.log('🏛️  Starting Pratyaksh 2.0 Complete Student Application Suite...\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const routesToTest = [
    {
      url: `${BASE_URL}/#/courses`,
      name: 'Courses Catalog',
      selector: '.course-card-editorial, .app-shell-main',
      expectText: 'Courses'
    },
    {
      url: `${BASE_URL}/#/subjects/6440dfbc632c6415afe69bbe`,
      name: 'Subject Modules',
      selector: '.app-shell-main',
      expectText: 'Subject'
    },
    {
      url: `${BASE_URL}/#/chapters/6440dfbc632c6415afe69bbf`,
      name: 'Chapter Lessons',
      selector: '.app-shell-main',
      expectText: 'Adhyaya'
    },
    {
      url: `${BASE_URL}/#/lesson/1`,
      name: 'Video Classroom',
      selector: '.app-shell-main',
      expectText: 'Lecture'
    },
    {
      url: `${BASE_URL}/#/tests`,
      name: 'Test Series Portal',
      selector: '.app-shell-main',
      expectText: 'Test Series'
    },
    {
      url: `${BASE_URL}/#/practice`,
      name: 'Practice Hub',
      selector: '.app-shell-main',
      expectText: 'Practice'
    },
    {
      url: `${BASE_URL}/#/performance`,
      name: 'Performance Analytics',
      selector: '.app-shell-main',
      expectText: 'Performance'
    },
    {
      url: `${BASE_URL}/#/notes`,
      name: 'Notes & Handouts',
      selector: '.app-shell-main',
      expectText: 'Handouts'
    },
    {
      url: `${BASE_URL}/#/tasks`,
      name: 'Study Planner & Tasks',
      selector: '.app-shell-main',
      expectText: 'Study Planner'
    },
    {
      url: `${BASE_URL}/#/learn-live`,
      name: 'Learn Live Classroom',
      selector: '.app-shell-main',
      expectText: 'Live Classroom'
    },
    {
      url: `${BASE_URL}/#/profile`,
      name: 'Student Profile',
      selector: '.app-shell-main',
      expectText: 'Student Profile'
    },
    {
      url: `${BASE_URL}/#/settings`,
      name: 'Settings & Preferences',
      selector: '.app-shell-main',
      expectText: 'Settings'
    },
    {
      url: `${BASE_URL}/#/purchase-history`,
      name: 'Purchase History & Invoices',
      selector: '.app-shell-main',
      expectText: 'Purchase History'
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const item of routesToTest) {
    console.log(`\nTesting Route: ${item.name} (${item.url})`);
    try {
      await page.goto(item.url, { waitUntil: 'networkidle0', timeout: 15000 });
      await new Promise(r => setTimeout(r, 600));

      // Check selector exists
      const element = await page.$(item.selector);
      assert(element !== null, `Element selector '${item.selector}' rendered`);

      // Check text in body
      const pageText = await page.evaluate(() => document.body.innerText);
      const hasText = pageText.toLowerCase().includes(item.expectText.toLowerCase());
      assert(hasText, `Page body contains expected text '${item.expectText}'`);

      // Verify no overlap on desktop
      const geometry = await page.evaluate(() => {
        const sidebar = document.querySelector('.app-shell-sidebar');
        const content = document.querySelector('.app-shell-main');
        if (!sidebar || !content) return null;
        const sRect = sidebar.getBoundingClientRect();
        const cRect = content.getBoundingClientRect();
        return {
          sidebarRight: sRect.right,
          contentLeft: cRect.left
        };
      });

      if (geometry) {
        assert(geometry.contentLeft >= geometry.sidebarRight - 1, `Layout sibling geometry verified (no content overlap)`);
      }

      passed += 2;
    } catch (err) {
      console.error(`  ❌ Error verifying ${item.name}: ${err.message}`);
      failed++;
    }
  }

  // Test Dark Mode on a secondary page
  console.log('\n--- Testing Dark Mode Consistency on Performance Page ---');
  await page.goto(`${BASE_URL}/#/performance`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));

  // Toggle theme to dark if not already
  const currentTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  if (currentTheme !== 'dark') {
    await page.click('.app-shell-header button[aria-label*="theme" i]');
    await new Promise(r => setTimeout(r, 400));
  }

  const darkSurfaceBg = await page.evaluate(() => {
    const card = document.querySelector('.app-shell-main .rounded-4');
    return card ? window.getComputedStyle(card).backgroundColor : null;
  });

  assert(darkSurfaceBg === 'rgb(34, 34, 34)' || darkSurfaceBg === 'rgb(27, 27, 27)', `Performance card background adapted to obsidian dark (${darkSurfaceBg})`);
  passed++;

  await browser.close();

  console.log('\n======================================================');
  console.log(`Complete Student Suite: ${passed} passed, ${failed} failed`);
  console.log('======================================================\n');

  if (failed > 0) process.exit(1);
}

runCompleteStudentSuite().catch(err => {
  console.error('Fatal Suite Error:', err);
  process.exit(1);
});
