import 'dotenv/config';import fs from 'node:fs';import {contentSourceHeaders} from '../server/contentSourceAuth.js';
const manifest=JSON.parse(fs.readFileSync('.local-tools/content-asset-manifest.json','utf8'));
const samples=['image','pdf'].flatMap(type=>manifest.assets.filter(a=>a.type===type&&a.status==='missing'&&a.key.startsWith('upload/')).slice(0,3));
const results=[];
for(const asset of samples){
 const url=new URL(asset.key.split('/').map(encodeURIComponent).join('/'),'https://portal.pratyakshayurveda.in/');
 try{
  const response=await fetch(url,{headers:{...contentSourceHeaders(process.env.PRATYAKSH_CONTENT_TOKEN),Range:'bytes=0-1023'},redirect:'error',signal:AbortSignal.timeout(15000)});
  let head=Buffer.alloc(0);const reader=response.body?.getReader();
  if(reader){try{while(head.length<1024){const part=await reader.read();if(part.done)break;head=Buffer.concat([head,Buffer.from(part.value)]);}}finally{await reader.cancel();}}
  const valid=asset.type==='pdf'?head.subarray(0,5).toString()==='%PDF-':head.subarray(0,3).equals(Buffer.from([255,216,255]))||head.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||head.toString('ascii',0,3)==='GIF'||head.toString('ascii',0,4)==='RIFF';
  results.push({type:asset.type,path:asset.key,status:response.status,contentType:response.headers.get('content-type'),declaredBytes:response.headers.get('content-length'),signatureValid:valid});
 }catch(error){results.push({type:asset.type,path:asset.key,error:error.name});}
}
fs.writeFileSync('.local-tools/content-asset-probes.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results.map(({path,...summary})=>summary),null,2));
