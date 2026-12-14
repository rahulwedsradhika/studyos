const base = 'https://portal.pratyakshayurveda.in/api/';

const chapters = [
  '6a007648e45c176dfc09ed94',
  '657c0d8e6affe70f03019d52',
  '69e47d83aec32753dfcc1aec',
  '69e477ebaec32753dfcbfec8',
  '69e5ed3faec32753dfd184b9'
];

async function testVideoEndpoints() {
  for (const chId of chapters) {
    console.log(`\n--- Testing Chapter: ${chId} ---`);
    const endpoints = [
      `video/chapter/${chId}`,
      `student/myVideos/chapter/${chId}`,
      `notes/chapter/${chId}`,
      `student/myNotes/chapter/${chId}`,
      `chapter/notes/${chId}`
    ];

    for (const ep of endpoints) {
      try {
        const res = await fetch(base + ep);
        const text = await res.text();
        console.log(`  ${ep} -> HTTP ${res.status}: ${text.slice(0, 150)}`);
      } catch (e) {
        console.log(`  ${ep} -> ERROR: ${e.message}`);
      }
    }
  }
}

testVideoEndpoints();

