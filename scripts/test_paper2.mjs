async function testSecondPaper() {
  const url = 'https://portal.pratyakshayurveda.in/api/test-paper/student/6446863c632c6415afe73786';
  const res = await fetch(url);
  const data = await res.json();
  console.log('Status:', data.status);
  console.log('Title:', data.data?.title);
  console.log('Total questions:', data.data?.totalQuestions);
  console.log('Questions count in questionList:', data.data?.questionList?.length);
}

testSecondPaper();

