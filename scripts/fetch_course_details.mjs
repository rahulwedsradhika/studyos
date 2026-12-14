import fs from 'fs';
import path from 'path';

const API_BASE = 'https://portal.pratyakshayurveda.in/api/';
const courses = JSON.parse(fs.readFileSync('temp_discovery/api_data/course.json', 'utf-8')).data || [];

async function fetchCourseDetails() {
  const dir = 'temp_discovery/api_courses';
  fs.mkdirSync(dir, { recursive: true });

  for (const c of courses.slice(0, 5)) {
    const cid = c._id;
    console.log(`Fetching details for course: ${c.name} (${cid})...`);
    
    // 1. course/allData/:id
    try {
      const res = await fetch(`${API_BASE}course/allData/${cid}`);
      if (res.ok) {
        const data = await res.json();
        fs.writeFileSync(path.join(dir, `allData_${cid}.json`), JSON.stringify(data, null, 2));
        console.log(`  Saved allData for ${c.name}`);
      }
    } catch (e) {}

    // 2. subject/course/:id
    try {
      const res = await fetch(`${API_BASE}subject/course/${cid}`);
      if (res.ok) {
        const data = await res.json();
        fs.writeFileSync(path.join(dir, `subject_course_${cid}.json`), JSON.stringify(data, null, 2));
        console.log(`  Saved subjects for ${c.name}: ${data.data?.length || 0} subjects`);
      }
    } catch (e) {}

    // 3. test-series/course/:id
    try {
      const res = await fetch(`${API_BASE}test-series/course/${cid}`);
      if (res.ok) {
        const data = await res.json();
        fs.writeFileSync(path.join(dir, `test_series_${cid}.json`), JSON.stringify(data, null, 2));
        console.log(`  Saved test-series for ${c.name}: ${data.data?.length || 0} series`);
      }
    } catch (e) {}
  }
}

fetchCourseDetails().catch(console.error);

