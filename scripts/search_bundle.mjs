import fs from 'fs';

const files = ['25.js', '454.js', 'main.js'];
for (const f of files) {
  const content = fs.readFileSync('temp_discovery/bundles/' + f, 'utf8');
  console.log(`Checking ${f}... length=${content.length}`);
  
  const matches1 = content.match(/["'][^"']*practice[^"']*["']/gi) || [];
  const unique1 = [...new Set(matches1)].slice(0, 20);
  console.log(`Practice matches in ${f}:`, unique1);

  const matches2 = content.match(/["'][^"']*chapter-details[^"']*["']/gi) || [];
  const unique2 = [...new Set(matches2)];
  console.log(`Chapter-details matches in ${f}:`, unique2);

  const matches3 = content.match(/["'][^"']*test-paper[^"']*["']/gi) || [];
  const unique3 = [...new Set(matches3)];
  console.log(`Test-paper matches in ${f}:`, unique3);
}

