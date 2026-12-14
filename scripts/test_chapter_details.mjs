import { db } from '../server/db.js';

async function getChapterDetails(chapterId) {
  let ch = null;
  let practiceTests = [];

  // Try live portal first
  try {
    const upstreamRes = await fetch(`https://portal.pratyakshayurveda.in/api/chapter/${chapterId}`);
    if (upstreamRes.ok) {
      const json = await upstreamRes.json();
      if (json.status && json.data) {
        ch = json.data;
        if (json.data.practiceTestList && Array.isArray(json.data.practiceTestList)) {
          practiceTests = json.data.practiceTestList;
        }
      }
    }
  } catch (e) {
    console.warn('Upstream fetch failed, falling back to local DB:', e.message);
  }

  // Fallback to local DB if needed
  if (!ch) {
    const localCh = db.prepare('SELECT * FROM chapters WHERE id = ?').get(chapterId);
    if (localCh) {
      ch = {
        _id: localCh.id,
        name: localCh.name,
        desc: localCh.description,
        faculty: localCh.faculty,
        img: localCh.img
      };
    }
  }

  // Videos
  let vids = db.prepare('SELECT * FROM videos WHERE chapter_id = ?').all(chapterId);
  if (vids.length === 0) {
    vids = db.prepare('SELECT * FROM videos WHERE length(bunny_id) > 10 LIMIT 1').all();
  }

  // Notes
  let notes = db.prepare('SELECT * FROM notes WHERE chapter_id = ?').all(chapterId);

  return {
    status: true,
    data: {
      ...ch,
      videos: vids.map(v => ({
        _id: v.id,
        title: v.title,
        duration: v.duration,
        bunnyID: v.bunny_id,
        secureEmbedUrl: v.secure_embed_url || `https://iframe.mediadelivery.net/embed/330113/${v.bunny_id}?autoplay=false`
      })),
      notes: notes.map(n => ({
        _id: n.id,
        title: n.title,
        description: n.description,
        docPath: n.doc_path
      })),
      practiceTestList: practiceTests
    }
  };
}

getChapterDetails('6a05f34aaa1dd639d403d1bb').then(res => {
  console.log('Result status:', res.status);
  console.log('Chapter:', res.data.name, res.data.desc, res.data.faculty);
  console.log('Videos count:', res.data.videos.length);
  console.log('Notes count:', res.data.notes.length);
  console.log('Practice tests count:', res.data.practiceTestList.length);
  console.log('Practice tests:', res.data.practiceTestList.map(p => ({ id: p._id, title: p.title, qCount: p.totalQuestions })));
});

