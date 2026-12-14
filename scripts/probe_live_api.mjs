const base = 'https://portal.pratyakshayurveda.in/api/';

async function probeSpecific() {
  // 1. Get courses
  const courseRes = await fetch(base + 'course');
  const courseData = await courseRes.json();
  const courses = courseData.data || [];
  console.log(`Found ${courses.length} courses from /api/course`);

  for (const c of courses.slice(0, 5)) {
    console.log(`\n--- Course: ${c.name} (${c._id}) ---`);
    // allData
    try {
      const r = await fetch(base + 'course/allData/' + c._id);
      const d = await r.json();
      console.log('course/allData/:id -> status:', d.status, 'message:', d.message, 'keys:', Object.keys(d.data || {}));
      if (d.data?.subjects) {
        console.log('  subjects count:', d.data.subjects.length);
      }
    } catch (e) {
      console.log('course/allData error:', e.message);
    }

    // subject/course/:id
    try {
      const r = await fetch(base + 'subject/course/' + c._id);
      const d = await r.json();
      console.log('subject/course/:id -> status:', d.status, 'data length:', d.data?.length);
      if (d.data?.length > 0) {
        const sub = d.data[0];
        console.log('  Sample subject:', sub.name, sub._id);
        // Probe chapter of this subject
        const chR = await fetch(base + 'sub-subject/chapter/active/' + sub._id);
        const chD = await chR.json();
        console.log('  sub-subject/chapter/active/:subId -> status:', chD.status, 'chapters count:', chD.data?.length);
        if (chD.data?.length > 0) {
          const chap = chD.data[0];
          console.log('    Sample chapter:', chap.name, chap._id);
          // Probe video of this chapter
          const vidR = await fetch(base + 'video/chapter/' + chap._id);
          const vidD = await vidR.json();
          console.log('    video/chapter/:chapId -> status:', vidD.status, 'videos count:', vidD.data?.length);
          if (vidD.data?.length > 0) {
            console.log('      Sample video:', JSON.stringify(vidD.data[0]));
          }
          // Probe notes of this chapter
          const notesR = await fetch(base + 'notes/chapter/' + chap._id);
          const notesD = await notesR.json();
          console.log('    notes/chapter/:chapId -> status:', notesD.status, 'notes count:', notesD.data?.length);
          if (notesD.data?.length > 0) {
            console.log('      Sample notes:', JSON.stringify(notesD.data[0]));
          }
        }
      }
    } catch (e) {
      console.log('subject/course error:', e.message);
    }
  }

  // 2. Probe Test Paper questions
  console.log('\n--- Probing Test Papers & Questions ---');
  const paperId = '668e2edbc3c96566bbd09f47'; // From DEMO TEST in test-series
  const qId = '668e3392c3c96566bbd0a393'; // From questionList

  const testEndpoints = [
    `test-paper/${paperId}`,
    `test-paper/student/${paperId}`,
    `test-series/paper/${paperId}`,
    `question/${qId}`,
    `question/paper/${paperId}`,
    `question`
  ];

  for (const ep of testEndpoints) {
    try {
      const r = await fetch(base + ep);
      const text = await r.text();
      console.log(`${ep} -> HTTP ${r.status}, length: ${text.length}`);
      if (text.length < 500) {
        console.log('  Response:', text);
      } else {
        console.log('  Preview:', text.slice(0, 300));
      }
    } catch (e) {
      console.log(`${ep} -> ERROR:`, e.message);
    }
  }
}

probeSpecific();

