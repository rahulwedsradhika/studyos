import {DatabaseSync} from 'node:sqlite';
import {cleanupDemoData,restoreCleanup} from '../server/demoDataCleanup.js';
const db=new DatabaseSync('database.sqlite');
try {
  const restoreIndex=process.argv.indexOf('--restore');
  console.log(JSON.stringify(restoreIndex>=0?{restored:restoreCleanup(db,process.argv[restoreIndex+1])}:cleanupDemoData(db,{apply:process.argv.includes('--apply')}),null,2));
} finally {db.close();}
