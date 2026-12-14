async function testPortal() {
  const endpoints = [
    'https://portal.pratyakshayurveda.in/api/student/chapter-details/6a007648e45c176dfc09ed94/6a05f34aaa1dd639d403d1bb',
    'https://portal.pratyakshayurveda.in/api/student/myPracticeTests/chapter/6a05f34aaa1dd639d403d1bb',
    'https://portal.pratyakshayurveda.in/api/practice-paper/6440dfbc632c6415afe69bc0',
    'https://portal.pratyakshayurveda.in/api/student/practice-paper/6440dfbc632c6415afe69bc0',
    'https://portal.pratyakshayurveda.in/api/test-paper/student/6440dfbc632c6415afe69bc0',
    'https://portal.pratyakshayurveda.in/api/student/myChapters/subject/69f44243a08eda4f2205253e',
    'https://portal.pratyakshayurveda.in/api/student/mySubjects/course/69f30ebda08eda4f22febd85',
    'https://portal.pratyakshayurveda.in/api/practice-paper/student/6440dfbc632c6415afe69bc0',
    'https://portal.pratyakshayurveda.in/api/student/quiz-practice/6440dfbc632c6415afe69bc0',
    'https://portal.pratyakshayurveda.in/api/practiceTest/6a05f34aaa1dd639d403d1bb',
    'https://portal.pratyakshayurveda.in/api/student/myPracticeTest/6a05f34aaa1dd639d403d1bb'
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      const text = await res.text();
      console.log(res.status, url, text.substring(0, 150));
    } catch (e) {
      console.log('Error', url, e.message);
    }
  }
}

testPortal();

