import fs from 'fs';

const content = fs.readFileSync('temp_discovery/bundles/main.js', 'utf8');

function extractAndDecompile(cmpName, index, nextIndex) {
  const chunk = content.substring(index, nextIndex);
  const constsIdx = chunk.indexOf('consts:');
  const tmplIdx = chunk.indexOf(',template:function');
  if (constsIdx === -1 || tmplIdx === -1) {
    console.log(`Could not find consts/template for ${cmpName}`);
    return;
  }
  const constsCode = chunk.substring(constsIdx + 7, tmplIdx);
  let consts = [];
  try {
    consts = eval(constsCode);
  } catch (e) {
    console.error(`Eval error for ${cmpName}:`, e.message);
    return;
  }

  const tmplStart = chunk.indexOf('template:function(t,s){');
  const tmplBody = chunk.substring(tmplStart);

  const opsRegex = /e\.(TgZ|_UZ|qZA|_uU|ALo|Y3z)\(([^)]*)\)/g;

  function formatAttrs(cIdx) {
    if (cIdx === undefined || cIdx === null) return '';
    const c = consts[cIdx];
    if (!c || !Array.isArray(c)) return '';
    let attrs = [];
    let i = 0;
    while (i < c.length) {
      if (c[i] === 1 && typeof c[i+1] === 'string') {
        attrs.push(`class="${c[i+1]}"`);
        i += 2;
      } else if (c[i] === 2 && typeof c[i+1] === 'string') {
        attrs.push(`style="${c[i+1]}"`);
        i += 2;
      } else if (typeof c[i] === 'string' && typeof c[i+1] === 'string') {
        attrs.push(`${c[i]}="${c[i+1]}"`);
        i += 2;
      } else {
        i++;
      }
    }
    return attrs.length ? ' ' + attrs.join(' ') : '';
  }

  const tagStack = [];
  let html = '';
  let match;

  while ((match = opsRegex.exec(tmplBody)) !== null) {
    const op = match[1];
    const args = match[2].split(',').map(s => s.trim().replace(/^["']|["']$/g, ''));
    
    if (op === 'TgZ') {
      const tagName = args[1];
      const cIdx = args[2] ? parseInt(args[2], 10) : null;
      const attrStr = formatAttrs(cIdx);
      const indent = '  '.repeat(tagStack.length);
      html += indent + '<' + tagName + attrStr + '>\n';
      tagStack.push(tagName);
    } else if (op === '_UZ') {
      const tagName = args[1];
      const cIdx = args[2] ? parseInt(args[2], 10) : null;
      const attrStr = formatAttrs(cIdx);
      const indent = '  '.repeat(tagStack.length);
      html += indent + '<' + tagName + attrStr + ' />\n';
    } else if (op === 'qZA') {
      if (tagStack.length > 0) {
        const tagName = tagStack.pop();
        const indent = '  '.repeat(tagStack.length);
        html += indent + '</' + tagName + '>\n';
      }
    } else if (op === '_uU') {
      const text = args.length > 1 ? args.slice(1).join(',') : '';
      if (text) {
        const indent = '  '.repeat(tagStack.length);
        html += indent + text + '\n';
      }
    }
  }

  fs.writeFileSync(`temp_discovery/decompiled_${cmpName}.html`, html, 'utf8');
  console.log(`Decompiled ${cmpName} -> temp_discovery/decompiled_${cmpName}.html (${html.length} chars)`);
}

extractAndDecompile('student_header', 266159, 273315);
extractAndDecompile('student_sidenav', 273315, 275443);
extractAndDecompile('studentdashboard', 320855, 323807);
extractAndDecompile('student_courses', 312120, 316021);
extractAndDecompile('student_tests', 360848, 364174);

