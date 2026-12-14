import 'dotenv/config';
import fs from 'node:fs';
// Use only a session obtained through the ordinary administrator sign-in flow.
// Do not create or insert sessions for this audit.
const token=process.env.ADMIN_AUDIT_TOKEN;
if(!token)throw Error('Normal administrator sign-in is required. Set ADMIN_AUDIT_TOKEN from an authorized session; this audit never creates sessions.');
const endpoints=['analytics/overview','students?limit=all','admins','plans','coupons','gateway/settings','gateway/transactions','reports/revenue?range=all','reports/revenue?range=30d','notifications','email/overview','email/settings','email/templates','email/sent','email/drafts','auth/google/settings?env=development','auth/google/settings?env=production','auth/activity?limit=50','live-classes'];
const results=[];
try {
  const settled=await Promise.allSettled(endpoints.map(async path=>{
    const response=await fetch('http://127.0.0.1:3002/api/admin/'+path,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(15000)});
    const body=await response.json();
    if(path==='analytics/overview' && response.ok){if(!Array.isArray(body.data.revenue30DaysTrend)||body.data.revenue30DaysTrend.length!==30)throw Error('Missing actual 30-day chart');}
    return {endpoint:path,http:response.status,pass:response.ok&&body.status===true,...(!response.ok?{error:body.error||body.message}:{})};
  }));
  settled.forEach((r,i)=>results.push(r.status==='fulfilled'?r.value:{endpoint:endpoints[i],pass:false,error:r.reason.message}));
  const templateResponse=await fetch('http://127.0.0.1:3002/api/admin/email/templates',{headers:{Authorization:'Bearer '+token}});
  const templates=(await templateResponse.json()).data || [];
  for(const template of templates){const response=await fetch(`http://127.0.0.1:3002/api/admin/email/templates/${template.id}/preview`,{method:'POST',headers:{Authorization:'Bearer '+token}});const body=await response.json();results.push({endpoint:`email/templates/${template.id}/preview`,http:response.status,pass:response.ok&&body.status===true&&!/\{\{\w+\}\}/.test(body.data?.html||'')});}
  const unauthorized=await fetch('http://127.0.0.1:3002/api/admin/students');results.push({endpoint:'students without authentication',http:unauthorized.status,pass:unauthorized.status===401});
}finally{ /* The supplied normal session is not modified. */ }
const report={checkedAt:new Date().toISOString(),scope:'Local API read paths and template previews; no payments, messages or provider configuration mutations.',passed:results.filter(r=>r.pass).length,total:results.length,results};
fs.writeFileSync('docs/admin-tab-api-audit.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
