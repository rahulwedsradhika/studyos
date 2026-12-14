const url = 'https://portal.pratyakshayurveda.in/api/test-paper/student/668e2edbc3c96566bbd09f47';

async function inspectPaper() {
  const r = await fetch(url);
  const data = await r.json();
  const paper = data.data;
  console.log('Paper Title:', paper.title);
  console.log('Total Questions in questionList:', paper.questionList?.length);
  if (paper.questionList?.length > 0) {
    const q1 = paper.questionList[0];
    console.log('Sample Question 1:\n', JSON.stringify(q1, null, 2));
    const q2 = paper.questionList[1];
    console.log('Sample Question 2:\n', JSON.stringify(q2, null, 2));
  }
}

inspectPaper();

