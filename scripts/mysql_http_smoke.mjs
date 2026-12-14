import 'dotenv/config';import assert from 'node:assert/strict';import crypto from 'node:crypto';import fs from 'node:fs';
import {getMysqlPool,closeMysqlPool} from '../server/db_mysql.js';
if(process.env.DB_HOST!=='127.0.0.1'||!/^ayurvedasidhi_.*test$/.test(process.env.DB_NAME||'')||[process.env.APP_ENV,process.env.NODE_ENV].includes('production'))throw Error('Only the isolated local MySQL test database is allowed.');
const base=process.env.SMOKE_BASE_URL||'http://127.0.0.1:3003',id='http_fixture_'+crypto.randomUUID(),email=id+'@example.invalid',password=crypto.randomBytes(20).toString('hex'),pool=getMysqlPool();
const salt=crypto.randomBytes(16),digest=crypto.scryptSync(password,salt,64),stored=`scrypt$${salt.toString('base64url')}$${digest.toString('base64url')}`;
const now=new Date().toISOString();let token;
async function request(url,{method='GET',body,auth=token}={}){const response=await fetch(base+url,{method,headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:body===undefined?undefined:JSON.stringify(body)});const data=await response.json();return {response,data};}
try{
  await pool.execute("INSERT INTO students(id,email,password_hash,full_name,email_verified,is_suspended,onboarding_state,role,created_at,updated_at) VALUES (?,?,?,?,1,0,'completed','student',?,?)",[id,email,stored,'LOCAL TEST ONLY',now,now]);
  await pool.execute("INSERT INTO memberships(id,student_id,plan_id,plan_name_snapshot,price_snapshot,currency,duration_months,order_ref,start_date,expiry_date,status,created_at,updated_at) VALUES (?,?,'plan_1m','LOCAL TEST ONLY',0,'INR',1,?,?,?,'active',?,?)",[id,id,id,now,'2099-01-01T00:00:00.000Z',now,now]);
  assert.equal((await request('/api/auth/login',{method:'POST',body:{email,password:'wrong',authProvider:'email'}})).response.status,401);
  const login=await request('/api/auth/login',{method:'POST',body:{email,password,authProvider:'email'}});assert.equal(login.response.status,200);token=login.data.token;assert.equal(typeof token,'string');
  assert.equal((await request('/api/student/me')).data.status,true);
  assert.equal((await request('/api/admin/students')).response.status,401);
  const task=await request('/api/student/tasks',{method:'POST',body:{title:'आयुर्वेदः revision',category:'Reading',priority:'Medium',notes:'',done:false}});assert.equal(task.response.status,201);
  const tasks=await request('/api/student/tasks');assert.equal(tasks.data.data.length,1);
  assert.equal((await request('/api/membership/overview')).data.data.state,'active');
  assert.equal((await request('/api/student/live-classes')).response.status,200);
  const [[video]]=await pool.query('SELECT id,chapter_id FROM videos LIMIT 1');
  assert.equal((await request('/api/video/chapter/'+video.chapter_id)).response.status,200);
  assert.equal((await request('/api/notes/chapter/'+video.chapter_id)).response.status,200);
  assert.equal((await request('/api/student/activity/lecture',{method:'POST',body:{lectureId:video.id,chapterId:video.chapter_id,positionSeconds:42}})).data.status,true);
  assert.equal((await request('/api/student/activity')).data.data.lectures[0].position_seconds,42);
  const [[question]]=await pool.query('SELECT * FROM questions LIMIT 1');
  const [[sharedPaper]]=await pool.query('SELECT p.id FROM test_papers p WHERE NOT EXISTS(SELECT 1 FROM questions q WHERE q.paper_id=p.id) AND EXISTS(SELECT 1 FROM test_paper_questions a WHERE a.paper_id=p.id) LIMIT 1');
  const paperId=sharedPaper?.id||question.paper_id;
  const paper=await request('/api/test-paper/'+paperId);assert.equal(paper.response.status,200);assert.ok(paper.data.data.questions.length>0);
  const attempt=await request('/api/test-response',{method:'POST',body:{paperId,answers:{},timeSpentSeconds:30,paperTitle:'tampered title'}});assert.equal(attempt.response.status,200);
  const [[storedAttempt]]=await pool.execute('SELECT paper_title FROM test_attempts WHERE student_id=?',[id]);assert.ok(storedAttempt);assert.notEqual(storedAttempt.paper_title,'tampered title');
  assert.equal((await request('/api/student/performance')).data.data.attempts.length,1);
  assert.equal((await request('/api/student/bookmarks',{method:'POST',body:{id:question.id,question:question.question_text||question.question_eng||'Question'}})).response.status,200);
  assert.equal((await request('/api/student/bookmarks')).data.data.length,1);
  await request('/api/auth/logout',{method:'POST'});
  assert.equal((await request('/api/student/me')).response.status,401);
  fs.writeFileSync('.local-tools/http-smoke.json',JSON.stringify({normalPasswordLogin:true,wrongPasswordRejected:true,adminDenied:true,taskPersistence:true,ownMembership:true,liveClassFeed:true,logoutRevoked:true},null,2));
  console.log('PASS: normal student login, ownership, task persistence, membership, live feed and logout revocation on local MySQL.');
}finally{
  for(const table of ['student_tasks','student_sessions','student_otps','lecture_history','student_saved_questions','student_exam_history','test_attempts','user_auth_identities','memberships']){
    if(table==='student_otps')await pool.execute('DELETE FROM student_otps WHERE email=?',[email]);else await pool.execute(`DELETE FROM \`${table}\` WHERE student_id=?`,[id]);
  }
  await pool.execute('DELETE FROM students WHERE id=?',[id]);await closeMysqlPool();
}
