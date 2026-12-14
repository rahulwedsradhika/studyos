async function fetchTest() {
  const url = 'https://portal.pratyakshayurveda.in/api/test-paper/student/6440dfbc632c6415afe69bc0';
  const res = await fetch(url);
  const data = await res.json();
  console.log('questionList length:', data.data.questionList?.length);
  if (data.data.questionList?.length > 0) {
    console.log('Sample questionList item:', data.data.questionList[0]);
  }
}

fetchTest();
