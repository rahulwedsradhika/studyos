import fs from 'fs';
import path from 'path';

const base = 'https://portal.pratyakshayurveda.in/api/';
const outDir = 'temp_discovery/full_curriculum';

async function harvestAllVideosAndNotes() {
  console.log('=== HARVESTING ALL REAL VIDEOS & NOTES ===');
  const modules = JSON.parse(fs.readFileSync(path.join(outDir, 'chapters.json'), 'utf8'));
  console.log(`Loaded ${modules.length} modules.`);

  const allChaptersList = [];
  for (const m of modules) {
    if (Array.isArray(m.chapterID)) {
      for (const ch of m.chapterID) {
        allChaptersList.push({
          ...ch,
          moduleId: m._id,
          moduleName: m.name || m.detail,
          subjectId: m.subjectID,
          courseId: m.courseID
        });
      }
    }
  }

  console.log(`Total individual chapters to probe: ${allChaptersList.length}`);

  const allVideos = [];
  const allNotes = [];
  const BATCH_SIZE = 8;

  for (let i = 0; i < allChaptersList.length; i += BATCH_SIZE) {
    const batch = allChaptersList.slice(i, i + BATCH_SIZE);
    await Promise.all(batch.map(async (ch) => {
      // 1. Fetch videos
      try {
        const vRes = await fetch(`${base}video/chapter/${ch._id}`);
        if (vRes.ok) {
          const vJson = await vRes.json();
          if (vJson.status && Array.isArray(vJson.data)) {
            vJson.data.forEach(v => {
              allVideos.push({
                ...v,
                chapterId: ch._id,
                chapterName: ch.name,
                moduleId: ch.moduleId,
                subjectId: ch.subjectId,
                courseId: ch.courseId
              });
            });
          }
        }
      } catch {}

      // 2. Fetch notes
      try {
        const nRes = await fetch(`${base}notes/chapter/${ch._id}`);
        if (nRes.ok) {
          const nJson = await nRes.json();
          if (nJson.status && Array.isArray(nJson.data)) {
            nJson.data.forEach(n => {
              allNotes.push({
                ...n,
                chapterId: ch._id,
                chapterName: ch.name,
                moduleId: ch.moduleId,
                subjectId: ch.subjectId,
                courseId: ch.courseId
              });
            });
          }
        }
      } catch {}
    }));

    if ((i + BATCH_SIZE) % 40 === 0 || i + BATCH_SIZE >= allChaptersList.length) {
      console.log(`Processed ${Math.min(i + BATCH_SIZE, allChaptersList.length)} / ${allChaptersList.length} chapters... (Found ${allVideos.length} videos, ${allNotes.length} notes)`);
    }
  }

  console.log('\n=== VIDEO & NOTES HARVEST COMPLETE ===');
  console.log(`Total real videos discovered: ${allVideos.length}`);
  console.log(`Total real notes/documents discovered: ${allNotes.length}`);

  fs.writeFileSync(path.join(outDir, 'all_real_videos.json'), JSON.stringify(allVideos, null, 2));
  fs.writeFileSync(path.join(outDir, 'all_real_notes.json'), JSON.stringify(allNotes, null, 2));
  fs.writeFileSync(path.join(outDir, 'all_flattened_chapters.json'), JSON.stringify(allChaptersList, null, 2));
}

harvestAllVideosAndNotes();

