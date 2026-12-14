import fs from 'node:fs';
const file='.env',key='PRATYAKSH_API_PROXY_TARGET',value='http://127.0.0.1:3002';
let content=fs.readFileSync(file,'utf8');const pattern=new RegExp('^'+key+'=.*$','m');
content=pattern.test(content)?content.replace(pattern,key+'='+value):content.replace(/\s*$/,'')+'\n'+key+'='+value+'\n';
fs.writeFileSync(file,content);console.log('Restored the local Vite proxy target to the existing API on port 3002. Other private settings were preserved.');
