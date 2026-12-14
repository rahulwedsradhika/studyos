import fs from 'fs';

for (const name of ['category_active', 'course', 'faculty', 'test-series', 'banner']) {
  const p = `temp_discovery/api_data/${name}.json`;
  if (fs.existsSync(p)) {
    const data = JSON.parse(fs.readFileSync(p, 'utf-8'));
    console.log(`\n=== ${name}.json ===`);
    if (Array.isArray(data)) {
      console.log(`Array of ${data.length} items. First item:`);
      console.log(JSON.stringify(data[0], null, 2));
    } else {
      console.log('Object keys:', Object.keys(data));
      console.log(JSON.stringify(data, null, 2).slice(0, 500));
    }
  }
}

