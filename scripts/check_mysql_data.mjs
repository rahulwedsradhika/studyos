import 'dotenv/config';import fs from 'node:fs';
import {getMysqlPool,closeMysqlPool} from '../server/db_mysql.js';
const pool=getMysqlPool();
const relations=[['subjects','course_id','courses'],['modules','subject_id','subjects'],['chapters','module_id','modules'],['videos','chapter_id','chapters'],['notes','chapter_id','chapters'],['questions','paper_id','test_papers'],['test_papers','series_id','test_series'],['student_tasks','student_id','students'],['lecture_history','student_id','students'],['student_saved_questions','student_id','students'],['user_auth_identities','student_id','students']];
const result=[];
try{for(const [table,column,parent]of relations){const [[row]]=await pool.query(`SELECT COUNT(*) AS missing FROM \`${table}\` c LEFT JOIN \`${parent}\` p ON p.id=c.\`${column}\` WHERE c.\`${column}\` IS NOT NULL AND c.\`${column}\`<>'' AND p.id IS NULL`);result.push({table,column,parent,missing:Number(row.missing)});}fs.writeFileSync('.local-tools/relationship-audit.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 const [[papers]]=await pool.query('SELECT COUNT(*) AS papersWithoutQuestions FROM test_papers p WHERE NOT EXISTS(SELECT 1 FROM test_paper_questions a WHERE a.paper_id=p.id)');
 const [[questions]]=await pool.query("SELECT SUM(CASE WHEN correct_option IS NULL OR UPPER(TRIM(correct_option)) NOT IN ('A','B','C','D') THEN 1 ELSE 0 END) AS questionsWithoutCanonicalAnswer,SUM(CASE WHEN reference_samhita IS NULL OR TRIM(reference_samhita)='' THEN 1 ELSE 0 END) AS questionsWithoutReference FROM questions");
 const quality={...papers,...questions};fs.writeFileSync('.local-tools/content-completeness.json',JSON.stringify(quality,null,2));console.log(JSON.stringify(quality));
}finally{await closeMysqlPool();}
