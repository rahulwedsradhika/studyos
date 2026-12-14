import fs from 'fs';

const css = fs.readFileSync('temp_discovery/bundles/styles.css', 'utf-8');

// Extract root CSS variables
const rootVars = css.match(/--[a-zA-Z0-9_-]+\s*:\s*[^;]+/g) || [];
console.log('--- CSS VARIABLES ---');
Array.from(new Set(rootVars)).forEach(v => console.log(v));

// Extract color hex codes
const hexColors = css.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
const colorCounts = {};
hexColors.forEach(c => {
  const norm = c.toLowerCase();
  colorCounts[norm] = (colorCounts[norm] || 0) + 1;
});
const topColors = Object.entries(colorCounts).sort((a, b) => b[1] - a[1]).slice(0, 30);
console.log('\n--- TOP HEX COLORS ---');
topColors.forEach(([c, cnt]) => console.log(`${c}: ${cnt}`));

// Extract font families
const fontFamilies = css.match(/font-family\s*:\s*[^;]+/gi) || [];
console.log('\n--- FONT FAMILIES ---');
Array.from(new Set(fontFamilies)).forEach(f => console.log(f));

