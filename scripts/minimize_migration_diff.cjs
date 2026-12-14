const fs=require('node:fs'),parser=require('@babel/parser');
const backup='.local-tools/pre-mysql-server/';
const normalized=source=>JSON.stringify(parser.parse(source,{sourceType:'module'}),(key,value)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments','comments','tokens'].includes(key)?undefined:value);
const restored=[];
for(const name of fs.readdirSync(backup).filter(n=>n.endsWith('.js'))){
 const destination='server/'+name;if(!fs.existsSync(destination))continue;
 const before=fs.readFileSync(backup+name,'utf8'),after=fs.readFileSync(destination,'utf8');
 if(normalized(before)===normalized(after)){fs.writeFileSync(destination,before);restored.push(name);}
}
for(const name of fs.readdirSync(backup).filter(n=>/^verify_.*\.test\.mjs$/.test(n))){fs.copyFileSync(backup+name,'tests/'+name);restored.push('tests/'+name);}
console.log('Preserved original formatting/unchanged legacy tests:',restored.join(', '));
