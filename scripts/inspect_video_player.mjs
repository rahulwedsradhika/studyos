import fs from 'fs';
import path from 'path';

const files = ['temp_discovery/bundles/main.js', 'temp_discovery/bundles/454.js', 'temp_discovery/bundles/25.js'];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  const content = fs.readFileSync(file, 'utf8');
  console.log(`\n--- Searching ${file} ---`);
  
  const bunnyIdx = content.indexOf('mediadelivery.net');
  if (bunnyIdx !== -1) {
    console.log('Found mediadelivery.net:');
    console.log(content.slice(Math.max(0, bunnyIdx - 200), bunnyIdx + 400));
  }

  // Search for video component or player
  const vidPlayerMatches = content.match(/.{0,100}(?:videoUrl|videoId|bunny|mediadelivery|videoPlayer|video_url).{0,100}/g);
  if (vidPlayerMatches) {
    console.log('Video player matches:', vidPlayerMatches.slice(0, 5));
  }
}

