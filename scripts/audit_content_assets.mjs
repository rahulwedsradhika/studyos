import 'dotenv/config';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {getMysqlPool,closeMysqlPool} from '../server/db_mysql.js';import {noteSourcePath} from '../server/noteFiles.js';
const pool=getMysqlPool(),root=path.resolve('public'),upload=path.join(root,'assets/upload');
const assets=new Map(),invalid=[],byTable={};
function normalized(value){
 const raw=String(value||'').trim();if(!raw)return null;
 if(/^data:/i.test(raw))return {kind:'inline',key:crypto.createHash('sha256').update(raw).digest('hex')};
 let pathname=raw;
 if(/^https?:\/\//i.test(raw)){const url=new URL(raw);if(url.origin!=='https://portal.pratyakshayurveda.in')return {kind:'external',key:raw,host:url.hostname};pathname=url.pathname;}
 pathname=decodeURIComponent(pathname).replace(/^\/+/, '');
 if(pathname.includes('\\')||pathname.split('/').some(p=>p==='..'||p==='.')||pathname.includes('\0'))throw Error('Unsafe asset path');
 const file=pathname.startsWith('upload/')?path.join(upload,pathname.slice(7)):pathname.startsWith('assets/upload/')?path.join(root,pathname):path.join(root,pathname);
 return {kind:'local',key:pathname.replace(/^assets\/upload\//,'upload/'),file};
}
function add(value,table,id,field,type='image'){
 try{const item=normalized(value);if(!item)return;const key=type+':'+item.key;if(!assets.has(key))assets.set(key,{...item,type,references:[]});assets.get(key).references.push({table,id,field});}catch{invalid.push({table,id,field});}
}
try{
 for(const table of ['categories','courses','subjects','modules','chapters','test_series','test_papers','faculty','blogs','testimonials']){
  const [rows]=await pool.query(`SELECT id,img FROM \`${table}\``);byTable[table]={records:rows.length,withImage:0,withoutImage:0};
  for(const row of rows){if(row.img){byTable[table].withImage++;add(row.img,table,row.id,'img');}else byTable[table].withoutImage++;}
 }
 const [notes]=await pool.query('SELECT id,doc_path FROM notes');let validNotePaths=0;
 for(const row of notes){try{const relative=noteSourcePath(row.doc_path);add('upload/'+relative,'notes',row.id,'doc_path','pdf');validNotePaths++;}catch{invalid.push({table:'notes',id:row.id,field:'doc_path'});}}
 const [questions]=await pool.query('SELECT id,question_text,question_eng,option_a,option_b,option_c,option_d,explanation,reference_samhita FROM questions');
 for(const row of questions)for(const [field,value]of Object.entries(row)){if(field==='id'||typeof value!=='string')continue;for(const match of value.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi))add(match[1].replaceAll('&amp;','&'),'questions',row.id,field);}
 const files=[];
 for(const asset of assets.values()){
  if(asset.kind==='local'){
   try{const stat=fs.statSync(asset.file);if(!stat.isFile())throw Error('Not a file');asset.bytes=stat.size;
    const descriptor=fs.openSync(asset.file,'r'),head=Buffer.alloc(12);try{fs.readSync(descriptor,head,0,12,0);}finally{fs.closeSync(descriptor);}
    asset.signatureValid=asset.type==='pdf'?head.subarray(0,5).toString()==='%PDF-':head.subarray(0,3).equals(Buffer.from([255,216,255]))||head.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||head.toString('ascii',0,3)==='GIF'||head.toString('ascii',0,4)==='RIFF'&&head.toString('ascii',8,12)==='WEBP'||/\.(?:svg|avif|ico)$/i.test(asset.file);
    asset.status=asset.signatureValid?'present':'invalid-file';
   }catch{asset.status='missing';}
  }else asset.status=asset.kind==='inline'?'inline':'external-unverified';files.push(asset);
 }
 const [videos]=await pool.query('SELECT id,bunny_id,vimo_id,secure_embed_url FROM videos');
 const videoStats={records:videos.length,bunnyIdPresent:0,embedUrlPresent:0,withoutPlayableReference:0,providerHosts:{},libraryIds:{}};
 for(const row of videos){if(row.bunny_id)videoStats.bunnyIdPresent++;if(row.secure_embed_url){videoStats.embedUrlPresent++;try{const u=new URL(row.secure_embed_url);videoStats.providerHosts[u.hostname]=(videoStats.providerHosts[u.hostname]||0)+1;const match=u.pathname.match(/\/(?:embed|play)\/(\d+)\//);if(match)videoStats.libraryIds[match[1]]=(videoStats.libraryIds[match[1]]||0)+1;}catch{}}if(!row.bunny_id&&!row.vimo_id&&!row.secure_embed_url)videoStats.withoutPlayableReference++;}
 const summarize=type=>{const entries=files.filter(f=>f.type===type);return {uniqueAssets:entries.length,present:entries.filter(f=>f.status==='present').length,missing:entries.filter(f=>f.status==='missing').length,invalid:entries.filter(f=>f.status==='invalid-file').length,externalUnverified:entries.filter(f=>f.status==='external-unverified').length,inline:entries.filter(f=>f.status==='inline').length,localBytes:entries.reduce((n,f)=>n+(f.bytes||0),0)};};
 const summary={timestamp:new Date().toISOString(),banners:byTable,images:summarize('image'),notes:{records:notes.length,validPaths:validNotePaths,...summarize('pdf')},videos:videoStats,invalidReferences:invalid.length};
 fs.mkdirSync('.local-tools',{recursive:true});fs.writeFileSync('.local-tools/content-asset-manifest.json',JSON.stringify({summary,assets:files,invalid},null,2));fs.writeFileSync('.local-tools/content-asset-summary.json',JSON.stringify(summary,null,2));
 console.log(JSON.stringify(summary,null,2));
}finally{await closeMysqlPool();}
