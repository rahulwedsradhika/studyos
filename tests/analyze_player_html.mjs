import fs from 'fs';

async function main() {
  const res = await fetch('https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?autoplay=false', {
    headers: {
      'Referer': 'http://localhost:3001/',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  });
  const text = await res.text();
  fs.writeFileSync('tests/player_valid_localhost.html', text, 'utf8');
  console.log('Saved player_valid_localhost.html, length:', text.length);

  const resDenied = await fetch('https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?autoplay=false', {
    headers: {
      'Referer': 'http://127.0.0.1:3001/',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  });
  const textDenied = await resDenied.text();
  fs.writeFileSync('tests/player_denied_127001.html', textDenied, 'utf8');
  console.log('Saved player_denied_127001.html, length:', textDenied.length);

  // Check what URLs are referenced in the valid html
  const urls = text.match(/https?:\/\/[^\s"'><]+/g) || [];
  const uniqueUrls = [...new Set(urls)];
  console.log('\nUnique URLs in player_valid_localhost.html:');
  for (const u of uniqueUrls) {
    if (u.includes('mediadelivery') || u.includes('b-cdn.net') || u.includes('bunny')) {
      console.log(' -', u);
    }
  }
}

main().catch(console.error);

