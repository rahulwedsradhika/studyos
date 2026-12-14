import fs from 'fs';
import path from 'path';
import { db } from '../server/db.js';

// Add img column if not exists
try {
  db.exec('ALTER TABLE subjects ADD COLUMN img TEXT;');
} catch (e) {
  // Column may already exist
}

const dir = 'temp_discovery/api_courses';
const files = fs.readdirSync(dir).filter(f => f.startsWith('subject_course_'));
let updatedCount = 0;

for (const f of files) {
  const json = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  if (json.data && Array.isArray(json.data)) {
    for (const sub of json.data) {
      if (sub._id && sub.img) {
        db.prepare('UPDATE subjects SET img = ? WHERE id = ?').run(sub.img, sub._id);
        updatedCount++;
      }
    }
  }
}

console.log(`Updated ${updatedCount} subjects with authentic img paths.`);

const sample = db.prepare("SELECT id, name, img FROM subjects WHERE course_id = '69f30ebda08eda4f22febd85'").all();
console.log('Sample subjects for Ayurdeeksha 3.0:');
sample.forEach(s => console.log(s.id, s.name, s.img));

