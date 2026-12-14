import fs from 'fs';

const main = fs.readFileSync('temp_discovery/bundles/main.js', 'utf-8');

// Find all class declarations or component names (e.g. class HomeComponent, class CourseComponent, etc.)
const componentNames = main.match(/class\s+([A-Za-z0-9_]+Component)\b/g) || [];
console.log(`Found ${componentNames.length} components:`);
const uniqueComponents = Array.from(new Set(componentNames.map(c => c.replace('class ', ''))));
uniqueComponents.sort().forEach(c => console.log('  ', c));

fs.writeFileSync('temp_discovery/components_list.json', JSON.stringify(uniqueComponents, null, 2));

