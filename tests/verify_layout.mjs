import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const URL_DASHBOARD = 'http://localhost:5173/#/student';
const URL_COURSES = 'http://localhost:5173/#/student/courses';

const outDir = 'localhost_screenshots/layout_fix_verification';
fs.mkdirSync(outDir, { recursive: true });

async function verify() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  console.log('--- 1. VERIFYING STUDENT DASHBOARD (/#/student) ---');
  await page.goto(URL_DASHBOARD, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  const dashboardMetrics = await page.evaluate(() => {
    const sidebar = document.querySelector('.main-sidebar');
    const header = document.querySelector('.main-header');
    const contentWrapper = document.querySelector('.content-wrapper');
    const categoryCards = Array.from(document.querySelectorAll('.box.bh'));
    const banner = document.querySelector('.box.bg-primary-light');

    const sBox = sidebar ? sidebar.getBoundingClientRect() : null;
    const hBox = header ? header.getBoundingClientRect() : null;
    const cBox = contentWrapper ? contentWrapper.getBoundingClientRect() : null;

    const cardsData = categoryCards.map(c => {
      const rect = c.getBoundingClientRect();
      const img = c.querySelector('.card-img-top');
      const imgRect = img ? img.getBoundingClientRect() : null;
      const title = c.querySelector('.box-title')?.innerText?.trim();
      const btn = c.querySelector('.btn')?.innerText?.trim();
      const detail = c.querySelector('.card-text')?.innerText?.trim();
      return {
        title,
        btn,
        detail,
        height: rect.height,
        width: rect.width,
        imgHeight: imgRect ? imgRect.height : 0,
        imgWidth: imgRect ? imgRect.width : 0
      };
    });

    return {
      sidebar: sBox ? { left: sBox.left, right: sBox.right, width: sBox.width } : null,
      header: hBox ? { top: hBox.top, height: hBox.height, bg: window.getComputedStyle(header).backgroundColor } : null,
      contentWrapper: cBox ? { left: cBox.left, marginLeft: window.getComputedStyle(contentWrapper).marginLeft, paddingTop: window.getComputedStyle(contentWrapper).paddingTop } : null,
      cardsCount: categoryCards.length,
      cardsData
    };
  });

  console.log('Dashboard Metrics:', JSON.stringify(dashboardMetrics, null, 2));

  // Save screenshot of Dashboard
  const dashPath = path.join(outDir, 'student_dashboard_fixed.png');
  await page.screenshot({ path: dashPath, fullPage: true });
  console.log('Dashboard screenshot saved to:', dashPath);

  console.log('\n--- 2. VERIFYING STUDENT COURSES (/#/student/courses) ---');
  await page.goto(URL_COURSES, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  const coursesMetrics = await page.evaluate(() => {
    const sidebar = document.querySelector('.main-sidebar');
    const header = document.querySelector('.main-header');
    const contentWrapper = document.querySelector('.content-wrapper');
    const heading = document.querySelector('h2');
    const courseCards = Array.from(document.querySelectorAll('.ayur-card'));

    const sBox = sidebar ? sidebar.getBoundingClientRect() : null;
    const cBox = contentWrapper ? contentWrapper.getBoundingClientRect() : null;
    const hBox = heading ? heading.getBoundingClientRect() : null;

    const cardsData = courseCards.slice(0, 4).map(c => {
      const rect = c.getBoundingClientRect();
      const img = c.querySelector('img');
      const imgRect = img ? img.getBoundingClientRect() : null;
      const title = c.querySelector('h5')?.innerText?.trim();
      return {
        title,
        height: rect.height,
        width: rect.width,
        imgHeight: imgRect ? imgRect.height : 0,
        left: rect.left
      };
    });

    return {
      sidebarRight: sBox ? sBox.right : 0,
      contentWrapperLeft: cBox ? cBox.left : 0,
      headingLeft: hBox ? hBox.left : 0,
      headingText: heading ? heading.innerText.trim() : null,
      cardsCount: courseCards.length,
      sampleCards: cardsData
    };
  });

  console.log('Courses Metrics:', JSON.stringify(coursesMetrics, null, 2));

  // Save screenshot of Courses
  const coursesPath = path.join(outDir, 'student_courses_fixed.png');
  await page.screenshot({ path: coursesPath, fullPage: true });
  console.log('Courses screenshot saved to:', coursesPath);

  await browser.close();
  console.log('\nVERIFICATION COMPLETE.');
}

verify().catch(console.error);
