import fs from 'fs';
import path from 'path';

const base = 'https://portal.pratyakshayurveda.in/api/';
const outDir = 'temp_discovery/full_curriculum';
fs.mkdirSync(outDir, { recursive: true });

async function fetchJson(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function harvestCurriculum() {
  console.log('=== HARVESTING FULL CURRICULUM, PAPERS, QUESTIONS & VIDEOS ===');

  // 1. All Courses
  const coursesRes = await fetchJson(base + 'course');
  const courses = coursesRes?.data || [];
  console.log(`Fetched ${courses.length} courses.`);
  fs.writeFileSync(path.join(outDir, 'courses.json'), JSON.stringify(courses, null, 2));

  const allSubjects = [];
  const allChapters = [];
  const allVideos = [];
  const allNotes = [];

  for (const c of courses) {
    console.log(`\nFetching curriculum for course: ${c.name} (${c._id})...`);
    const subRes = await fetchJson(base + 'subject/course/' + c._id);
    const subjects = subRes?.data || [];
    console.log(`  -> Found ${subjects.length} subjects.`);

    for (const s of subjects) {
      allSubjects.push({ ...s, courseID: c._id });

      const chapRes = await fetchJson(base + 'sub-subject/chapter/active/' + s._id);
      const chapters = chapRes?.data || [];
      if (chapters.length > 0) {
        console.log(`    Subject: ${s.name} (${s._id}) -> ${chapters.length} chapters`);
      }

      for (const ch of chapters) {
        allChapters.push({ ...ch, subjectID: s._id, courseID: c._id });

        // Videos
        const vidRes = await fetchJson(base + 'video/chapter/' + ch._id);
        const videos = vidRes?.data || [];
        if (videos.length > 0) {
          console.log(`      Chapter: ${ch.name} -> ${videos.length} VIDEOS FOUND!`);
          videos.forEach(v => allVideos.push({ ...v, chapterID: ch._id }));
        }

        // Notes
        const notesRes = await fetchJson(base + 'notes/chapter/' + ch._id);
        const notes = notesRes?.data || [];
        if (notes.length > 0) {
          console.log(`      Chapter: ${ch.name} -> ${notes.length} NOTES FOUND!`);
          notes.forEach(n => allNotes.push({ ...n, chapterID: ch._id }));
        }
      }
    }
  }

  console.log('\n--- HARVEST SUMMARY ---');
  console.log(`Total Courses: ${courses.length}`);
  console.log(`Total Subjects: ${allSubjects.length}`);
  console.log(`Total Chapters: ${allChapters.length}`);
  console.log(`Total Videos: ${allVideos.length}`);
  console.log(`Total Notes: ${allNotes.length}`);

  fs.writeFileSync(path.join(outDir, 'subjects.json'), JSON.stringify(allSubjects, null, 2));
  fs.writeFileSync(path.join(outDir, 'chapters.json'), JSON.stringify(allChapters, null, 2));
  fs.writeFileSync(path.join(outDir, 'videos.json'), JSON.stringify(allVideos, null, 2));
  fs.writeFileSync(path.join(outDir, 'notes.json'), JSON.stringify(allNotes, null, 2));
}

harvestCurriculum();

