async function testChapter() {
  const url = 'https://portal.pratyakshayurveda.in/api/chapter/6a05f34aaa1dd639d403d1bb';
  const res = await fetch(url);
  const data = await res.json();
  console.log('practiceTestList:', JSON.stringify(data.data.practiceTestList, null, 2));
}

testChapter();
