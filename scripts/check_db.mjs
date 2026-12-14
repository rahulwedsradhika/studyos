import { db } from '../server/db.js';

const cTotal = db.prepare("SELECT count(*) as c FROM chapters WHERE subject_id = '69f44243a08eda4f2205253e'").get();
console.log('Total chapters with subject_id 69f44243a08eda4f2205253e:', cTotal.c);
