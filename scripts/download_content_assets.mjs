import 'dotenv/config';import fs from 'node:fs';import fsp from 'node:fs/promises';import path from 'node:path';import crypto from 'node:crypto';import {Readable,Transform} from 'node:stream';import {pipeline} from 'node:stream/promises';
import {contentSourceHeaders} from '../server/contentSourceAuth.js';
const root=path.resolve('.local-tools/content-bundle'),manifest=JSON.parse(fs.readFileSync('.local-tools/content-asset-manifest.json','utf8'));
fs.mkdirSync(root,{recursive:true});const journalFile=path.join(root,'transfer.jsonl'),summaryFile=path.join(root,'summary.json');
const prior=new Map();if(fs.existsSync(journalFile))for(const line of fs.readFileSync(journalFile,'utf8').split('\n').filter(Boolean)){try{const row=JSON.parse(line);prior.set(row.key,row);}catch{}}
const tasks=manifest.assets.filter(a=>a.kind==='local'&&a.key.startsWith('upload/'));let cursor=0,stop=false;
const stats={total:tasks.length,verified:0,downloaded:0,copied:0,resumed:0,failed:0,bytes:0,startedAt:new Date().toISOString(),complete:false};
const failures=[],budget=20*1024**3;
function signature(type,head,file){if(type==='pdf')return head.subarray(0,5).toString()==='%PDF-';return head.subarray(0,3).equals(Buffer.from([255,216,255]))||head.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||head.toString('ascii',0,3)==='GIF'||head.toString('ascii',0,4)==='RIFF'&&head.toString('ascii',8,12)==='WEBP'||head.toString('ascii',4,8)==='ftyp'&&/avif|avis/.test(head.toString('ascii',8,16));}
async function inspect(file,type){const stat=await fsp.stat(file),handle=await fsp.open(file,'r'),head=Buffer.alloc(32);try{await handle.read(head,0,head.length,0);}finally{await handle.close();}if(!signature(type,head,file))throw Error('Invalid file signature');const digest=crypto.createHash('sha256');for await(const chunk of fs.createReadStream(file))digest.update(chunk);return {bytes:stat.size,sha256:digest.digest('hex')};}
function checkpoint(){fs.writeFileSync(summaryFile,JSON.stringify({...stats,failures},null,2));}
async function transfer(asset){
 const relative=asset.key.slice(7);if(!relative||relative.includes('\\')||relative.split('/').some(p=>p==='.'||p==='..'))throw Error('Unsafe destination');
 const destination=path.join(root,asset.type==='pdf'?'notes':'uploads',relative),key=asset.type+':'+asset.key;
 await fsp.mkdir(path.dirname(destination),{recursive:true});
 const old=prior.get(key);
 if(old?.status==='verified'&&fs.existsSync(destination)){const verified=await inspect(destination,asset.type);if(verified.sha256===old.sha256){stats.resumed++;stats.verified++;stats.bytes+=verified.bytes;return;}}
 const part=destination+'.'+crypto.randomUUID()+'.part';
 try{
  if(asset.status==='present'&&fs.existsSync(asset.file)){await fsp.copyFile(asset.file,part);stats.copied++;}
  else{
   const url=new URL(asset.key.split('/').map(encodeURIComponent).join('/'),'https://portal.pratyakshayurveda.in/');
   const response=await fetch(url,{headers:contentSourceHeaders(process.env.PRATYAKSH_CONTENT_TOKEN),redirect:'error',signal:AbortSignal.timeout(90000)});
   if(!response.ok){await response.body?.cancel();throw Object.assign(Error('HTTP '+response.status),{status:response.status});}
   const declared=Number(response.headers.get('content-length')||0),limit=asset.type==='pdf'?100*1024**2:20*1024**2;
   if(declared>limit){await response.body?.cancel();throw Error('File exceeds transfer size limit');}
   let bytes=0;const bounded=new Transform({transform(chunk,_encoding,done){bytes+=chunk.length;if(bytes>limit||stats.bytes+bytes>budget)done(Error('Transfer size limit exceeded'));else done(null,chunk);}});
   await pipeline(Readable.fromWeb(response.body),bounded,fs.createWriteStream(part,{flags:'wx'}));stats.downloaded++;
  }
  const verified=await inspect(part,asset.type);await fsp.rename(part,destination);
  const record={key,status:'verified',...verified,path:path.relative(root,destination).replaceAll('\\','/'),verifiedAt:new Date().toISOString()};fs.appendFileSync(journalFile,JSON.stringify(record)+'\n');prior.set(key,record);stats.verified++;stats.bytes+=verified.bytes;
 }finally{await fsp.unlink(part).catch(()=>{});}
}
const timer=setInterval(()=>{checkpoint();console.log(JSON.stringify({verified:stats.verified,total:stats.total,downloaded:stats.downloaded,failed:stats.failed,megabytes:Math.round(stats.bytes/1024**2)}));},10000);
async function worker(){while(!stop){const asset=tasks[cursor++];if(!asset)break;if(stats.bytes>=budget){stop=true;failures.push({error:'20 GB transfer budget reached; resume after reviewing available storage.'});break;}
 try{await transfer(asset);}catch(error){stats.failed++;failures.push({type:asset.type,key:asset.key,status:error.status||null,error:error.name==='TimeoutError'?'timeout':error.message});fs.appendFileSync(journalFile,JSON.stringify({key:asset.type+':'+asset.key,status:'failed',error:error.message})+'\n');if([401,403].includes(error.status)){stop=true;failures.push({error:'Source authorization denied. Transfer paused; no access restriction was bypassed.'});}}
}}
try{await Promise.all(Array.from({length:4},worker));stats.complete=stats.verified===stats.total;stats.finishedAt=new Date().toISOString();}finally{clearInterval(timer);checkpoint();console.log(JSON.stringify(stats));}
if(!stats.complete)process.exitCode=2;
