import fs from 'fs';
import path from 'path';

const dir = 'c:/Users/targe/Downloads/pratyakshayurveda/src/pages/admin';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

for (const file of files) {
  const content = fs.readFileSync(path.join(dir, file), 'utf-8');
  const lines = content.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes('className="admin-card"') || line.includes("className='admin-card'")) {
      // Find the card content until next admin-card or 50 lines
      const context = lines.slice(i, i + 60).join('\n');
      const hasHeader = context.includes('admin-card-header');
      const hasBody = context.includes('admin-card-body');
      const hasTable = context.includes('admin-table') || context.includes('admin-table-container');
      const hasDirectPadding = line.includes('padding:') || lines[i+1]?.includes('padding:');

      if (!hasBody && !hasTable && !hasDirectPadding) {
        console.log(`MISSING BODY/TABLE in ${file}:${i + 1}`);
        console.log(lines.slice(i, i + 6).join('\n'));
        console.log('---------------------------------------------');
      }
    }
  }
}

