import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function debugDom() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  console.log('Navigating to http://localhost:3001/#/student ...');
  await page.goto('http://localhost:3001/#/student', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));

  // 1. Check sidebar and content-wrapper positioning
  const layoutMetrics = await page.evaluate(() => {
    const sidebar = document.querySelector('.main-sidebar');
    const header = document.querySelector('.main-header');
    const contentWrapper = document.querySelector('.content-wrapper');
    const welcomeBox = document.querySelector('.box.bg-primary-light');
    const firstCatCard = document.querySelector('.box.bh');
    const catCardBody = document.querySelector('.dashboardCard');
    const catImg = document.querySelector('.dashboardCard img');

    function rect(el) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: r.top, left: r.left, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
    }

    function style(el, props) {
      if (!el) return null;
      const s = window.getComputedStyle(el);
      const res = {};
      props.forEach(p => res[p] = s.getPropertyValue(p));
      return res;
    }

    return {
      sidebar: {
        rect: rect(sidebar),
        style: style(sidebar, ['position', 'top', 'left', 'width', 'z-index', 'display'])
      },
      header: {
        rect: rect(header),
        style: style(header, ['position', 'top', 'left', 'height', 'z-index'])
      },
      contentWrapper: {
        rect: rect(contentWrapper),
        style: style(contentWrapper, ['position', 'margin-left', 'padding-top', 'width', 'overflow'])
      },
      welcomeBox: {
        rect: rect(welcomeBox),
        style: style(welcomeBox, ['margin-left', 'width', 'height'])
      },
      firstCatCard: {
        rect: rect(firstCatCard),
        style: style(firstCatCard, ['width', 'height', 'min-height', 'overflow', 'display', 'background-color'])
      },
      catCardBody: {
        rect: rect(catCardBody),
        style: style(catCardBody, ['height', 'overflow', 'display', 'flex-direction'])
      },
      catImg: {
        rect: rect(catImg),
        style: style(catImg, ['width', 'height', 'max-height', 'object-fit', 'display'])
      }
    };
  });

  console.log('--- DASHBOARD LAYOUT METRICS ---');
  console.log(JSON.stringify(layoutMetrics, null, 2));

  // 2. Check header overlapping elements
  const headerDetails = await page.evaluate(() => {
    const headerLinks = Array.from(document.querySelectorAll('.main-header a, .main-header span, .main-header li')).map(el => {
      const r = el.getBoundingClientRect();
      return {
        tag: el.tagName,
        text: el.innerText?.slice(0, 30),
        className: el.className,
        rect: { left: r.left, top: r.top, width: r.width, height: r.height }
      };
    });
    return headerLinks.filter(l => l.rect.width > 0 && l.rect.height > 0);
  });

  console.log('\n--- HEADER VISIBLE ELEMENTS ---');
  console.log(JSON.stringify(headerDetails.slice(0, 15), null, 2));

  // 3. Now navigate to http://localhost:3001/#/student/courses
  console.log('\nNavigating to http://localhost:3001/#/student/courses ...');
  await page.goto('http://localhost:3001/#/student/courses', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));

  const coursesMetrics = await page.evaluate(() => {
    const sidebar = document.querySelector('.main-sidebar');
    const coursesPage = document.querySelector('.courses-page');
    const title = document.querySelector('.courses-page h2');
    const firstCard = document.querySelector('.courses-page .ayur-card') || document.querySelector('.courses-page .card');

    function rect(el) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: r.top, left: r.left, width: r.width, height: r.height };
    }

    return {
      sidebarRect: rect(sidebar),
      coursesPageRect: rect(coursesPage),
      titleRect: rect(title),
      firstCardRect: rect(firstCard)
    };
  });

  console.log('--- COURSES PAGE METRICS ---');
  console.log(JSON.stringify(coursesMetrics, null, 2));

  await browser.close();
}

debugDom().catch(console.error);
