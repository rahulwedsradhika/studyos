import puppeteer from 'puppeteer-core';import fs from 'node:fs';import path from 'node:path';
const executable=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>fs.existsSync(p));
const browser=await puppeteer.launch({executablePath:executable,headless:true,userDataDir:path.resolve('.local-tools/recovery-browser'),args:['--no-first-run']});
try{
 const page=await browser.newPage(),errors=[],failed=[];page.on('pageerror',error=>errors.push(error.message));
 page.on('response',response=>{if(response.status()>=400&&response.url().startsWith('http://127.0.0.1:5173/'))failed.push({url:new URL(response.url()).pathname,status:response.status()});});
 await page.setViewport({width:1440,height:960});await page.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForFunction(()=>document.body.innerText.trim().length>80,{timeout:20000}).catch(()=>{});
 for(let i=0;i<4;i++){await page.evaluate(()=>window.scrollBy(0,700));await new Promise(resolve=>setTimeout(resolve,400));}
 await new Promise(resolve=>setTimeout(resolve,1500));
 const images=await page.evaluate(()=>Array.from(document.images).map(img=>({src:img.getAttribute('src'),loaded:img.complete&&img.naturalWidth>0})));
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'.local-tools/recovery-home.png',fullPage:false});
 const report={pageErrors:errors,failedRequests:failed,bodyText:await page.evaluate(()=>document.body.innerText.slice(0,400)),images:images.length,loadedImages:images.filter(img=>img.loaded).length,brokenImages:images.filter(img=>!img.loaded)};
 fs.writeFileSync('.local-tools/recovery-browser-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
