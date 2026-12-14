import fs from 'node:fs';
const tables=JSON.parse(fs.readFileSync('.local-tools/schema-audit.json','utf8'));
const quote=n=>'`'+n.replaceAll('`','``')+'`';
const statements=['-- Baseline v2: complete current application schema, no user data.', 'SET NAMES utf8mb4;'];
for(const table of tables){
  const indexed=new Set(table.indexes.flatMap(i=>i.columns.map(c=>c.name)).concat(table.columns.filter(c=>c.pk).map(c=>c.name)));
  for(const other of tables)for(const fk of other.foreignKeys)if(fk.table===table.name)indexed.add(fk.to);
  for(const fk of table.foreignKeys)indexed.add(fk.from);
  const columns=table.columns.map(c=>{
    let type=/INT/i.test(c.type)?'BIGINT':/REAL|FLOAT|DOUBLE/i.test(c.type)?(/price|amount|discount_value/i.test(c.name)?'DECIMAL(14,2)':'DOUBLE'):'LONGTEXT';
    if(type==='LONGTEXT'&&(indexed.has(c.name)||c.name.endsWith('_id')||c.name==='email'))type='VARCHAR(191)';
    if(type==='LONGTEXT'&&c.dflt_value!=null)type='VARCHAR(512)';
    let def=c.dflt_value;
    if(def!==null&&/datetime|strftime|CURRENT_TIMESTAMP/i.test(def))def=null;
    return `${quote(c.name)} ${type}${c.notnull||c.pk?' NOT NULL':' NULL'}${def!==null&&type!=='LONGTEXT'?' DEFAULT '+def:''}`;
  });
  const pk=table.columns.filter(c=>c.pk).sort((a,b)=>a.pk-b.pk);
  if(pk.length)columns.push('PRIMARY KEY ('+pk.map(c=>quote(c.name)).join(',')+')');
  let index=0;
  for(const i of table.indexes.filter(i=>i.origin!=='pk')){
    if(i.partial||i.columns.some(c=>!c.name))throw Error('An index needs manual migration: '+table.name);
    columns.push(`${i.unique?'UNIQUE ':''}KEY ${quote('ix_'+table.name+'_'+(++index))} (${i.columns.map(c=>quote(c.name)).join(',')})`);
  }
  statements.push(`CREATE TABLE IF NOT EXISTS ${quote(table.name)} (\n  ${columns.join(',\n  ')}\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;`);
}
for(const table of tables)for(const fk of table.foreignKeys)statements.push(`ALTER TABLE ${quote(table.name)} ADD CONSTRAINT ${quote('fk_'+table.name+'_'+fk.id)} FOREIGN KEY (${quote(fk.from)}) REFERENCES ${quote(fk.table)} (${quote(fk.to)});`);
fs.mkdirSync('database/migrations/mysql',{recursive:true});
const sql=statements.join('\n\n')+'\n';
fs.writeFileSync('database/migrations/mysql/001_current_application.sql',sql);
fs.writeFileSync('database/schema.sql',sql);
fs.writeFileSync('database/import/source-schema.json',JSON.stringify(tables.map(({count,...schema})=>schema),null,2)+'\n');
console.log('Generated schema for',tables.length,'tables.');
