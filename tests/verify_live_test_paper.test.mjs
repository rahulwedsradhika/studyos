import test from 'node:test';
import assert from 'node:assert/strict';
import { createLivePaperHandlers, matchPaperRoute, isExamSubmissionRoute } from '../server/liveTestPaper.js';

const testPaper = {
  _id: 'paper123',
  title: 'Verified Ayurveda Test',
  duration: 25,
  perQMarks: 4,
  perQNegMarks: 1,
  questionList: [
    { _id: 'q1', question: { hindi: 'प्रश्न एक', eng: 'Question one' }, opt1: { hindi: 'उत्तर A' },
      opt2: { hindi: 'उत्तर B' }, opt3: { hindi: 'उत्तर C' }, opt4: { hindi: 'उत्तर D' },
      correctOpt: 2, solution: { data: 'Classical reference' } },
    { _id: 'q2', question: { hindi: 'प्रश्न दो' }, opt1: { eng: 'A' },
      opt2: { eng: 'B' }, opt3: { eng: 'C' }, opt4: { eng: 'D' },
      correctOpt: 1, solution: { data: 'Another reference' } }
  ]
};
function res() {
  return {
    statusCode: 200, body: null, headers: {},
    setHeader(key,value) {this.headers[key.toLowerCase()]=value;return this;},
    status(code) {this.statusCode=code;return this;},
    json(body) {this.body=body;return this;}
  };
}
function mockFetch(paper = testPaper, code = 200) {
  return async (url, opts) => {
    assert.equal(new URL(url).pathname, '/api/test-paper/student/paper123');
    assert.equal(opts.method,'GET');
    return new Response(JSON.stringify({status:true,data:paper}), {status:code,headers:{'content-type':'application/json'}});
  };
}

test('practice returns authentic bilingual questions with correct answers and explanations', async () => {
  const handler = createLivePaperHandlers({fetchImpl:mockFetch()});
  const result=res();
  const route=matchPaperRoute('student/quiz-practice/paper123');
  assert.equal(route.mode,'practice');
  await handler.getPaper({},result,route);
  assert.equal(result.statusCode,200);
  assert.equal(result.body.data.questions.length,2);
  assert.equal(result.body.data.questions[0].correctOption,'B');
  assert.equal(result.body.data.questions[0].questionEng,'Question one');
  assert.equal(result.body.data.questions[0].options[0].text,'उत्तर A');
  assert.equal(result.body.data.paper.totalMarks,8);
});
test('exam omits answer key and explanations until submission',async()=>{
  const handler=createLivePaperHandlers({fetchImpl:mockFetch()});
  const result=res();
  await handler.getPaper({},result,matchPaperRoute('test-paper/paper123'));
  assert.equal(result.statusCode,200);
  assert.equal(result.body.data.questions.length,2);
  assert.equal(result.body.data.questions[0].correctOption,undefined);
  assert.equal(result.body.data.questions[0].explanation,undefined);
});
test('preview submission evaluates the actual source paper and returns review',async()=>{
  const handler=createLivePaperHandlers({fetchImpl:mockFetch()});
  const result=res();
  await handler.submit({body:{paperId:'paper123',answers:{q1:'B',q2:'D'},timeSpentSeconds:100}},result);
  assert.equal(result.statusCode,200);
  assert.equal(result.body.data.correctCount,1);
  assert.equal(result.body.data.incorrectCount,1);
  assert.equal(result.body.data.score,3);
  assert.equal(result.body.data.totalMarks,8);
  assert.equal(result.body.data.detailedReview.length,2);
  assert.ok(result.body.data.attemptId.startsWith('preview-'));
});
test('empty question sets and protected source errors are explicit',async()=>{
  const empty=createLivePaperHandlers({fetchImpl:mockFetch({...testPaper,questionList:[]})});
  const result=res();
  await empty.getPaper({},result,matchPaperRoute('test-paper/paper123'));
  assert.equal(result.statusCode,404);
  const protectedHandler=createLivePaperHandlers({fetchImpl:mockFetch(testPaper,403)});
  const forbidden=res();
  await protectedHandler.getPaper({},forbidden,matchPaperRoute('test-paper/paper123'));
  assert.equal(forbidden.statusCode,403);
});
test('only allowlisted paper and evaluation routes match',()=>{
  assert.equal(matchPaperRoute('admin/quiz-practice/paper123'),null);
  assert.equal(matchPaperRoute('test-paper/not/valid'),null);
  assert.equal(isExamSubmissionRoute('test-response'),true);
  assert.equal(isExamSubmissionRoute('test-response/student/startend'),true);
  assert.equal(isExamSubmissionRoute('admin/mutate'),false);
});
