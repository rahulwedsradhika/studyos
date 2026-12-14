import fs from 'fs';
import path from 'path';

const base = 'https://portal.pratyakshayurveda.in/api/';
const outDir = 'temp_discovery/full_curriculum';
const vidCacheDir = path.join(outDir, 'videos_cache');
fs.mkdirSync(vidCacheDir, { recursive: true });

async function harvestAllVideosAndNotes() {
  console.log('=== FAST HARVESTING ALL REAL VIDEOS & NOTES ===');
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
  fs.writeFileSync(path.join(outDir, 'all_flattened_chapters.json'), JSON.stringify(allChaptersList, null, 2));

  let totalVideos = 0;
  let totalNotes = 0;
  const allVideos = [];
  const allNotes = [];
  const BATCH_SIZE = 25;

  for (let i = 0; i < allChaptersList.length; i += BATCH_SIZE) {
    const batch = allChaptersList.slice(i, i + BATCH_SIZE);
    await Promise.all(batch.map(async (ch) => {
      const cacheFile = path.join(vidCacheDir, `${ch._id}.json`);
      if (fs.existsSync(cacheFile)) {
        try {
          const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
          if (cached.videos) {
            cached.videos.forEach(v => allVideos.push(v));
            totalVideos += cached.videos.length;
          }
          if (cached.notes) {
            cached.notes.forEach(n => allNotes.push(n));
            totalNotes += cached.notes.length;
          }
          return;
        } catch {}
      }

      const itemVideos = [];
      const itemNotes = [];

      // 1. Fetch videos
      try {
        const vRes = await fetch(`${base}video/chapter/${ch._id}`);
        if (vRes.ok) {
          const vJson = await vRes.json();
          if (vJson.status && Array.isArray(vJson.data)) {
            vJson.data.forEach(v => {
              const fullV = {
                ...v,
                chapterId: ch._id,
                chapterName: ch.name,
                moduleId: ch.moduleId,
                subjectId: ch.subjectId,
                courseId: ch.courseId
              };
              itemVideos.push(fullV);
              allVideos.push(fullV);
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
              const fullN = {
                ...n,
                chapterId: ch._id,
                chapterName: ch.name,
                moduleId: ch.moduleId,
                subjectId: ch.subjectId,
                courseId: ch.courseId
              };
              itemNotes.push(fullN);
              allNotes.push(fullN);
            });
          }
        }
      } catch {}

      totalVideos += itemVideos.length;
      totalNotes += itemNotes.length;
      fs.writeFileSync(cacheFile, JSON.stringify({ videos: itemVideos, notes: itemNotes }));
    }));

    if ((i + BATCH_SIZE) % 100 === 0 || i + BATCH_SIZE >= allChaptersList.length) {
      console.log(`Processed ${Math.min(i + BATCH_SIZE, allChaptersList.length)} / ${allChaptersList.length} chapters... (Found ${totalVideos} videos, ${totalNotes} notes)`);
    }
  }

  console.log('\n=== VIDEO & NOTES HARVEST COMPLETE ===');
  console.log(`Total real videos discovered: ${allVideos.length}`);
  console.log(`Total real notes/documents discovered: ${allNotes.length}`);

  fs.writeFileSync(path.join(outDir, 'all_real_videos.json'), JSON.stringify(allVideos, null, 2));
  fs.writeFileSync(path.join(outDir, 'all_real_notes.json'), JSON.stringify(allNotes, null, 2));
}

harvestAllVideosAndNotes();

