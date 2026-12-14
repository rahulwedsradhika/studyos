// An isolated development-only MariaDB server; no service installation or real account credentials.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {spawn,spawnSync} from 'node:child_process';import mysql from 'mysql2/promise';
const base=path.resolve('.local-tools/mariadb');
const distribution=fs.readdirSync(base).find(n=>fs.existsSync(path.join(base,n,'bin/mariadb-install-db.exe')));
if(!distribution)throw Error('Extract the official MariaDB Windows ZIP under .local-tools/mariadb first.');
const bin=path.join(base,distribution,'bin'),data=path.resolve('.local-tools/mysql-data');
const configFile=path.resolve('.local-tools/mysql-test.env');
if(fs.existsSync(configFile))throw Error('Local MySQL configuration already exists; use its existing settings rather than resetting data.');
const password=crypto.randomBytes(32).toString('hex');
const init=spawnSync(path.join(bin,'mariadb-install-db.exe'),['--datadir='+data,'--password='+password,'--port=3307'],{windowsHide:true,encoding:'utf8'});
if(init.status!==0)throw Error('MariaDB initialization failed; inspect local files.');
const process=spawn(path.join(bin,'mariadbd.exe'),['--datadir='+data,'--port=3307','--bind-address=127.0.0.1','--character-set-server=utf8mb4','--collation-server=utf8mb4_bin'],{detached:true,stdio:'ignore',windowsHide:true});process.unref();
let connection;
for(let attempt=0;attempt<60;attempt++){try{connection=await mysql.createConnection({host:'127.0.0.1',port:3307,user:'root',password});break;}catch{await new Promise(r=>setTimeout(r,500));}}
if(!connection)throw Error('Local MariaDB did not become ready.');
await connection.query('CREATE DATABASE IF NOT EXISTS ayurvedasidhi_migration_test CHARACTER SET utf8mb4 COLLATE utf8mb4_bin');
await connection.end();
fs.writeFileSync(configFile,`APP_ENV=development\nNODE_ENV=development\nDB_CONNECTION=mysql\nDB_HOST=127.0.0.1\nDB_PORT=3307\nDB_NAME=ayurvedasidhi_migration_test\nDB_USER=root\nDB_PASSWORD=${password}\nPRATYAKSH_CONTENT_MODE=local\nPORT=3003\n`,{mode:0o600,flag:'wx'});
fs.writeFileSync('.local-tools/mysql.pid',String(process.pid));
console.log('Isolated MariaDB is running at 127.0.0.1:3307. Private settings are in .local-tools/mysql-test.env.');
