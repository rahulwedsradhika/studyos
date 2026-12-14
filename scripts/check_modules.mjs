import { db } from '../server/db.js';

const mods = db.prepare("SELECT * FROM modules WHERE subject_id = '69f44243a08eda4f2205253e'").all();
for (const m of mods) {
  const chaps = db.prepare("SELECT count(*) as c FROM chapters WHERE module_id = ?").get(m.id);
  console.log(`Module: ${m.name} (${m.id}) -> ${chaps.c} chapters`);
  const first3 = db.prepare("SELECT id, name, img FROM chapters WHERE module_id = ? ORDER BY order_num ASC LIMIT 3").all(m.id);
  console.log('   first 3:', first3);
}

