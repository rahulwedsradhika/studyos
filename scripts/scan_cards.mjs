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
      // Look at next 10 lines
      const context = lines.slice(i, i + 12).join('\n');
      // Check if it has admin-card-header
      const hasHeader = context.includes('admin-card-header');
      const hasBody = context.includes('admin-card-body');
      const hasTable = context.includes('admin-table');
      const hasPadding = context.includes('padding');

      if (hasHeader && !hasBody && !hasTable) {
        console.log(`POTENTIAL ISSUE in ${file}:${i + 1}`);
        console.log(context.slice(0, 300));
        console.log('---------------------------------------------');
      } else if (!hasHeader && !hasBody && !hasTable && !hasPadding) {
        console.log(`CARD WITHOUT PADDING in ${file}:${i + 1}`);
        console.log(context.slice(0, 300));
        console.log('---------------------------------------------');
      }
    }
  }
}

