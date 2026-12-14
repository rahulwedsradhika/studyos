import fs from 'node:fs';import path from 'node:path';
const files=fs.readdirSync('src/pages/admin').filter(n=>n.endsWith('.jsx')).map(n=>'src/pages/admin/'+n).concat(fs.readdirSync('src/pages').filter(n=>/^Admin.*\.jsx$/.test(n)).map(n=>'src/pages/'+n));
const changed=[];
for(const file of files){const body=fs.readFileSync(file,'utf8');if(!/\bfetch\s*\(/.test(body)||body.includes('adminFetch'))continue;
 const relative=path.relative(path.dirname(file),'src/services/adminFetch').replaceAll('\\','/');fs.writeFileSync(file,`import {adminFetch as fetch} from '${relative.startsWith('.')?relative:'./'+relative}';\n`+body);changed.push(file);
}console.log('Connected legacy admin fetch calls:',changed.join(', '));
