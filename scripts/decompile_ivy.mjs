import fs from 'fs';

const consts = JSON.parse(fs.readFileSync('temp_discovery/homepage_consts.json', 'utf8'));
const raw = fs.readFileSync('temp_discovery/homepage_raw_cmp.txt', 'utf8');

// Find template function body
const tmplStart = raw.indexOf('template:function(t,s){');
const tmplBody = raw.substring(tmplStart);

// Let's inspect the Ivy operations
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
    // elementStart(index, tagName, constIndex)
    const tagName = args[1];
    const cIdx = args[2] ? parseInt(args[2], 10) : null;
    const attrStr = formatAttrs(cIdx);
    const indent = '  '.repeat(tagStack.length);
    html += indent + '<' + tagName + attrStr + '>\n';
    tagStack.push(tagName);
  } else if (op === '_UZ') {
    // element(index, tagName, constIndex)
    const tagName = args[1];
    const cIdx = args[2] ? parseInt(args[2], 10) : null;
    const attrStr = formatAttrs(cIdx);
    const indent = '  '.repeat(tagStack.length);
    html += indent + '<' + tagName + attrStr + ' />\n';
  } else if (op === 'qZA') {
    // elementEnd()
    if (tagStack.length > 0) {
      const tagName = tagStack.pop();
      const indent = '  '.repeat(tagStack.length);
      html += indent + '</' + tagName + '>\n';
    }
  } else if (op === '_uU') {
    // text(index, text)
    const text = args.length > 1 ? args.slice(1).join(',') : '';
    if (text) {
      const indent = '  '.repeat(tagStack.length);
      html += indent + text + '\n';
    }
  }
}

fs.writeFileSync('temp_discovery/decompiled_homepage.html', html, 'utf8');
console.log('Successfully decompiled homepage to temp_discovery/decompiled_homepage.html. Length:', html.length);

