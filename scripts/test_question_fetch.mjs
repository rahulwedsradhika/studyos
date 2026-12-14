async function getTestQuestions(paperId) {
  let paperData = null;

  try {
    const upstreamRes = await fetch(`https://portal.pratyakshayurveda.in/api/test-paper/student/${paperId}`);
    if (upstreamRes.ok) {
      const json = await upstreamRes.json();
      if (json.status && json.data) {
        paperData = json.data;
      }
    }
  } catch (e) {
    console.warn('Upstream test fetch failed:', e.message);
  }

  if (paperData && paperData.questionList) {
    const questions = paperData.questionList.map((q, idx) => {
      // Clean HTML or preserve
      const hindiQ = q.question?.hindi || '';
      const engQ = q.question?.eng || '';
      const opts = [
        { key: 'A', text: q.opt1?.hindi || q.opt1?.eng || '' },
        { key: 'B', text: q.opt2?.hindi || q.opt2?.eng || '' },
        { key: 'C', text: q.opt3?.hindi || q.opt3?.eng || '' },
        { key: 'D', text: q.opt4?.hindi || q.opt4?.eng || '' }
      ];
      const optLetterMap = { 1: 'A', 2: 'B', 3: 'C', 4: 'D' };
      const correctOption = optLetterMap[q.correctOpt] || (typeof q.correctOpt === 'string' ? q.correctOpt.toUpperCase() : 'A');

      return {
        _id: q._id,
        index: idx + 1,
        question: hindiQ,
        questionEng: engQ,
        options: opts,
        opt1: q.opt1,
        opt2: q.opt2,
        opt3: q.opt3,
        opt4: q.opt4,
        correctOpt: q.correctOpt,
        correctOption,
        explanation: q.solution?.data || '',
        samhitaReference: q.solution?.data || ''
      };
    });

    return {
      status: true,
      message: 'Test paper retrieved successfully',
      data: {
        paper: {
          _id: paperData._id,
          title: paperData.title,
          durationMinutes: paperData.durationMinutes || 40,
          perQMarks: paperData.perQMarks || 4,
          perQNegMarks: paperData.perQNegMarks || 1,
          totalQuestions: questions.length,
          totalMarks: questions.length * (paperData.perQMarks || 4)
        },
        questions
      }
    };
  }

  return { status: false, message: 'Not found' };
}

getTestQuestions('6440dfbc632c6415afe69bc0').then(res => {
  console.log('Status:', res.status);
  console.log('Paper:', res.data.paper);
  console.log('Question 1:', res.data.questions[0]);
});

