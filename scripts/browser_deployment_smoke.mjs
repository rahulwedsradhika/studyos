import puppeteer from 'puppeteer-core';import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const executable=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>fs.existsSync(p));
if(!executable)throw Error('A local browser executable is required.');
const browser=await puppeteer.launch({executablePath:executable,headless:true,userDataDir:path.resolve('.local-tools/browser-smoke'),args:['--no-first-run']});
try{const page=await browser.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('about:blank');await page.addScriptTag({path:path.resolve('node_modules/dompurify/dist/purify.min.js')});
  const implementation=fs.readFileSync('src/services/safeHtml.js','utf8').replace(/import DOMPurify[^;]+;/,'const DOMPurify=window.DOMPurify;').replace('export function','function');
  const sanitized=await page.evaluate(source=>{
    const run=new Function(source+';return sanitizeLearningHtml;')();
    return run('<p>आयुर्वेदः हिन्दी <b>Correct answer</b></p><img src=x onerror="alert(1)"><a href="javascript:alert(1)">bad</a><iframe srcdoc="<script>alert(1)</script>"></iframe>');
  },implementation);
  assert.match(sanitized,/आयुर्वेदः हिन्दी/);assert.match(sanitized,/<b>Correct answer<\/b>/);assert.doesNotMatch(sanitized,/onerror|javascript:|iframe|srcdoc|<script/i);
  const result=[];
  for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
    await page.setViewport(viewport);
    for(const route of ['/','/login']){
      await page.goto('http://127.0.0.1:3004'+route,{waitUntil:'networkidle2'});
      const body=await page.locator('body').waitHandle();assert.ok((await body.evaluate(el=>el.innerText)).length>100);
      if(route==='/login')assert.ok(await page.locator('body').waitHandle().then(h=>h.evaluate(el=>/sign in|login|email/i.test(el.innerText))));
      result.push({route,width:viewport.width,rendered:true});
    }
  }
  assert.deepEqual(errors,[]);fs.writeFileSync('.local-tools/browser-smoke.json',JSON.stringify({result,pageErrors:errors,richTextXssRejected:true},null,2));console.log('PASS: rich-text XSS rejected; staging landing/login render at mobile and desktop widths without JavaScript page errors.');
}finally{await browser.close();}
