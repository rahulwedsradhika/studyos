import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
const local=dotenv.parse(fs.readFileSync('.local-tools/mysql-test.env')),base=dotenv.parse(fs.readFileSync('.env'));
const cwd=path.resolve('.local-tools/staging-runtime');fs.mkdirSync(cwd,{recursive:true});
const variables={...base,...local,APP_ENV:'staging',NODE_ENV:'production',APP_URL:'https://staging.example.invalid',EMAIL_APP_URL:'https://staging.example.invalid',HOST:'127.0.0.1',PORT:'3004',AUTH_SESSION_SECRET:crypto.randomBytes(48).toString('hex'),OWNER_EMAIL:'owner@example.invalid',PERSISTENT_STORAGE_DIR:path.resolve('.local-tools/staging-storage'),ALLOWED_ORIGINS:'https://staging.example.invalid',ALLOW_LIVE_PAYMENTS:'false'};
delete variables.GOOGLE_CLIENT_SECRET;
const connection=await mysql.createConnection({host:local.DB_HOST,port:Number(local.DB_PORT),user:local.DB_USER,password:local.DB_PASSWORD,database:local.DB_NAME});
const [[owner]]=await connection.query("SELECT email FROM admin_users WHERE role='super_admin' AND is_active=1 LIMIT 1");await connection.end();
if(!owner)throw Error('No existing active superadmin is available for staging bootstrap.');variables.OWNER_EMAIL=owner.email;
fs.writeFileSync('.local-tools/staging-check.env',Object.entries(variables).map(([key,value])=>key+'='+JSON.stringify(value)).join('\n')+'\n',{mode:0o600});
// The original compiled UI is mounted by the caller via this copy. No upload data copied.
fs.cpSync('dist',path.join(cwd,'dist'),{recursive:true});
console.log('Prepared private staging-check environment and compiled assets. No production service configured.');
