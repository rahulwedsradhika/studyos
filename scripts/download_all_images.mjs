import fs from 'fs';
import path from 'path';

const homeData = JSON.parse(fs.readFileSync('temp_discovery/home_extracted.json', 'utf-8'));
const courseData = JSON.parse(fs.readFileSync('temp_discovery/api_data/course.json', 'utf-8')).data || [];
const facultyData = JSON.parse(fs.readFileSync('temp_discovery/api_data/faculty.json', 'utf-8')).data || [];
const categoryData = JSON.parse(fs.readFileSync('temp_discovery/api_data/category_active.json', 'utf-8')).data || [];
const testSeriesData = JSON.parse(fs.readFileSync('temp_discovery/api_data/test-series.json', 'utf-8')).data || [];

const allImages = new Set();

// 1. From home
homeData.images.forEach(img => {
  if (img.startsWith('http')) {
    allImages.add(img);
  } else {
    // normalize relative path
    const clean = img.replace(/^(\.\.\/)+/, '').replace(/^\//, '');
    allImages.add(`https://pratyakshayurveda.in/${clean}`);
  }
});

// 2. From courses
courseData.forEach(c => {
  if (c.img) allImages.add(`https://portal.pratyakshayurveda.in/${c.img}`);
});

// 3. From faculty
facultyData.forEach(f => {
  if (f.img) allImages.add(`https://portal.pratyakshayurveda.in/${f.img}`);
});

// 4. From categories
categoryData.forEach(c => {
  if (c.img) allImages.add(`https://portal.pratyakshayurveda.in/${c.img}`);
});

// 5. From test series
testSeriesData.forEach(t => {
  if (t.paperID && Array.isArray(t.paperID)) {
    t.paperID.forEach(p => {
      if (p.img) allImages.add(`https://portal.pratyakshayurveda.in/${p.img}`);
    });
  }
});

console.log(`Discovered ${allImages.size} unique image URLs to download.`);

async function downloadImages() {
  const baseDir = 'public/assets';
  let successCount = 0;
  let failCount = 0;

  for (const imgUrl of allImages) {
    let localSub = '';
    if (imgUrl.includes('portal.pratyakshayurveda.in/upload/')) {
      const fileName = path.basename(decodeURIComponent(imgUrl));
      localSub = path.join('upload', fileName);
    } else if (imgUrl.includes('assets/website-assets/')) {
      const parts = imgUrl.split('assets/website-assets/')[1];
      localSub = path.join('website-assets', decodeURIComponent(parts));
    } else {
      const fileName = path.basename(decodeURIComponent(imgUrl));
      localSub = path.join('images', fileName);
    }

    const fullLocalPath = path.join(baseDir, localSub);
    fs.mkdirSync(path.dirname(fullLocalPath), { recursive: true });

    try {
      const res = await fetch(encodeURI(imgUrl));
      if (res.ok) {
        const buffer = await res.arrayBuffer();
        fs.writeFileSync(fullLocalPath, Buffer.from(buffer));
        successCount++;
      } else {
        console.warn(`Failed [${res.status}]: ${imgUrl}`);
        failCount++;
      }
    } catch (e) {
      console.warn(`Error on ${imgUrl}: ${e.message}`);
      failCount++;
    }
  }

  console.log(`\nFinished downloading assets: ${successCount} succeeded, ${failCount} failed.`);
}

downloadImages().catch(console.error);

