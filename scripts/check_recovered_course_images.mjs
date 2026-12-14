const base='http://127.0.0.1:5173';
const response=await fetch(base+'/api/course',{signal:AbortSignal.timeout(10000)}),payload=await response.json();
if(!response.ok||!Array.isArray(payload.data))throw Error('Course API did not return its catalogue.');
const rows=payload.data,results=[];let cursor=0;
async function worker(){while(cursor<rows.length){const row=rows[cursor++],value=row.img||'',url=new URL(value.startsWith('http')?value:'/'+value.replace(/^\/+/,''),base);try{const r=await fetch(url,{headers:{Range:'bytes=0-31'},signal:AbortSignal.timeout(10000)});const head=Buffer.from(await r.arrayBuffer());results.push({status:r.status,valid:r.ok&&(head.subarray(0,3).equals(Buffer.from([255,216,255]))||head.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||head.toString('ascii',0,3)==='GIF'||head.toString('ascii',0,4)==='RIFF')});}catch(error){results.push({valid:false,error:error.name});}}}
await Promise.all(Array.from({length:4},worker));console.log(JSON.stringify({courses:rows.length,workingBanners:results.filter(r=>r.valid).length,failedBanners:results.filter(r=>!r.valid)},null,2));
