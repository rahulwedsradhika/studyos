import fs from 'fs';
import path from 'path';

function checkDir(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) {
      checkDir(p);
    } else if (f.endsWith('.jsx') || f.endsWith('.js')) {
      const code = fs.readFileSync(p, 'utf-8');
      if (code.includes('useEffect(') || code.includes('useEffect (')) {
        const hasImport = /import\s+[^;]*useEffect[^;]*from\s+['"]react['"]/.test(code);
        const hasReactDot = /React\.useEffect/.test(code);
        if (!hasImport && !hasReactDot) {
          console.log('MISSING useEffect IMPORT:', p);
        }
      }
    }
  }
}
checkDir('src');
