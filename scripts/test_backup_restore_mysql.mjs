import 'dotenv/config';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import mysql from 'mysql2/promise';import {spawnSync,spawn} from 'node:child_process';
if(process.env.DB_HOST!=='127.0.0.1'||process.env.DB_PORT!=='3307'||process.env.DB_NAME!=='ayurvedasidhi_migration_test')throw Error('This test can only operate on the isolated portable MariaDB instance.');
const root=path.resolve('.local-tools'),dist=fs.readdirSync(path.join(root,'mariadb'))[0],bin=path.join(root,'mariadb',dist,'bin');
const config={host:'127.0.0.1',port:3307,user:process.env.DB_USER,password:process.env.DB_PASSWORD,decimalNumbers:true,dateStrings:true};
const suffix=crypto.randomBytes(4).toString('hex');
const cnf=path.join(root,'mysql-backup.cnf'),output=path.join(root,'mysql-backup-'+suffix+'.sql'),restore='ayurvedasidhi_restore_'+suffix+'_test';
if(fs.existsSync(output))throw Error('Backup exists; preserve it and use a new test checkpoint.');
fs.writeFileSync(cnf,`[client]\nhost=127.0.0.1\nport=3307\nuser=${config.user}\npassword=${config.password}\n`,{mode:0o600});
const dump=spawnSync(path.join(bin,'mariadb-dump.exe'),['--defaults-extra-file='+cnf,'--single-transaction','--skip-add-drop-table','--skip-comments','--result-file='+output,process.env.DB_NAME],{windowsHide:true});
if(dump.status!==0)throw Error('Local database backup failed.');
let connection=await mysql.createConnection(config);
await connection.query('CREATE DATABASE IF NOT EXISTS '+restore+' CHARACTER SET utf8mb4 COLLATE utf8mb4_bin');
const [[existing]]=await connection.query('SELECT COUNT(*) AS n FROM information_schema.TABLES WHERE TABLE_SCHEMA=?',[restore]);if(existing.n)throw Error('Restore-test target must be empty; no existing records will be overwritten.');
const load=spawnSync(path.join(bin,'mariadb.exe'),['--defaults-extra-file='+cnf,'--database='+restore,'--execute=source '+output.replaceAll('\\','/')],{windowsHide:true});
if(load.status!==0)throw Error('Local restore test failed.');
const [tables]=await connection.query('SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA=? ORDER BY TABLE_NAME',[process.env.DB_NAME]);
const report=[];
for(const {name}of tables){
 const [keys]=await connection.query('SELECT COLUMN_NAME AS name FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=? AND TABLE_NAME=? AND CONSTRAINT_NAME=\'PRIMARY\' ORDER BY ORDINAL_POSITION',[process.env.DB_NAME,name]);
 const order=keys.length?' ORDER BY '+keys.map(k=>'`'+k.name+'`').join(','):'';
 const [a]=await connection.query('SELECT * FROM `'+process.env.DB_NAME+'`.`'+name+'`'+order),[b]=await connection.query('SELECT * FROM `'+restore+'`.`'+name+'`'+order);
 const digest=rows=>crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex');
 if(digest(a)!==digest(b))throw Error('Restore reconciliation mismatch in '+name);
 report.push({table:name,count:a.length,equal:true});
}
await connection.query('SHUTDOWN').catch(error=>{if(!/closed|lost|shutdown/i.test(error.message))throw error;});await connection.end().catch(()=>{});
// The TCP socket closes before InnoDB releases its files on Windows.
await new Promise(resolve=>setTimeout(resolve,2000));connection=null;
const child=spawn(path.join(bin,'mariadbd.exe'),['--datadir='+path.join(root,'mysql-data'),'--port=3307','--bind-address=127.0.0.1','--character-set-server=utf8mb4','--collation-server=utf8mb4_bin'],{detached:true,stdio:'ignore',windowsHide:true});child.unref();
for(let i=0;i<60;i++){try{connection=await mysql.createConnection(config);break;}catch{await new Promise(r=>setTimeout(r,500));}}
if(!connection)throw Error('MariaDB restart did not become ready; original data is preserved.');
const [[after]]=await connection.query('SELECT COUNT(*) AS n FROM `'+process.env.DB_NAME+'`.questions');await connection.end();
if(after.n!==report.find(t=>t.table==='questions').count)throw Error('Restart persistence mismatch.');
fs.writeFileSync(path.join(root,'mysql.pid'),String(child.pid));
fs.writeFileSync(path.join(root,'backup-restore-report.json'),JSON.stringify({tables:report,restoreEqual:true,restartPersistence:true,privateBackupPath:path.relative(process.cwd(),output)},null,2));
console.log('PASS: private backup restored into a separate empty local database; '+report.length+' tables match by content hash; MariaDB restart preserved questions.');
