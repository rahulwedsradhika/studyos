import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const db = new DatabaseSync('database.sqlite', { readOnly: true });
const tables = db.prepare("SELECT name,sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
const report = tables.map(({name, sql}) => ({ name, sql, count: db.prepare(`SELECT COUNT(*) AS n FROM "${name}"`).get().n,
  columns: db.prepare(`PRAGMA table_info("${name}")`).all(),
  indexes: db.prepare(`PRAGMA index_list("${name}")`).all().map(i => ({...i, columns: db.prepare(`PRAGMA index_info("${i.name}")`).all()})),
  foreignKeys: db.prepare(`PRAGMA foreign_key_list("${name}")`).all() }));
fs.mkdirSync('.local-tools', {recursive:true});
fs.writeFileSync('.local-tools/schema-audit.json', JSON.stringify(report,null,2));
console.log(JSON.stringify({ tables: report.map(t=>({name:t.name,count:t.count})), foreignKeyViolations:db.prepare('PRAGMA foreign_key_check').all().length },null,2));
db.close();
