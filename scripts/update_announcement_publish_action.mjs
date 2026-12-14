import fs from 'node:fs';
const file='src/pages/admin/AdminLiveClassesPage.jsx';let source=fs.readFileSync(file,'utf8');
const marker="{post.state!=='draft'&&<button";
const replacement="{post.state==='draft'&&<button type=\"button\" className=\"admin-btn admin-btn-primary admin-btn-sm\" disabled={busy} onClick={()=>publish(post)}><Radio size={14}/>Publish to students</button>}"+marker;
if(!source.includes('onClick={()=>publish(post)}')){if(!source.includes(marker))throw Error('Announcement action markup changed; review before editing.');source=source.replace(marker,replacement);fs.writeFileSync(file,source);}
console.log('Draft announcement rows have an explicit Publish to students action.');
