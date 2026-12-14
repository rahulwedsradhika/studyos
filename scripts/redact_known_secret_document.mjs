import fs from 'node:fs';import dotenv from 'dotenv';
const env=dotenv.parse(fs.readFileSync('.env'));
const secret=env.GOOGLE_CLIENT_SECRET,file='docs/LOGIN_ROUTE_REPAIR.md';
if(secret&&secret.length>=12&&fs.existsSync(file)){
 const before=fs.readFileSync(file,'utf8'),after=before.replaceAll(secret,'[REDACTED: revoke/rotate the historical Google client secret]');
 if(before!==after){fs.writeFileSync(file,after);console.log('Redacted the known Google client secret from '+file+'. Historical objects remain unchanged.');}
}
