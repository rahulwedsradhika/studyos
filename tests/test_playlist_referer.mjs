const testOrigins = [
  'http://localhost:3001',
  'http://localhost:5173',
  'http://127.0.0.1:3001',
  'http://127.0.0.1:5173',
  'http://10.62.253.232:3001',
  'https://magic-reggae-unto-imagine.trycloudflare.com',
  'https://pratyakshayurveda.in',
  'https://portal.pratyakshayurveda.in',
  'https://iframe.mediadelivery.net',
  'no-referer'
];

const playlistUrl = 'https://vz-55bf182c-cd0.b-cdn.net/b9a8f623-8205-4d85-8950-7943f48bc72a/playlist.m3u8';

async function testPlaylist() {
  for (const origin of testOrigins) {
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    };
    if (origin !== 'no-referer') {
      headers['Referer'] = origin + '/';
      headers['Origin'] = origin;
    }
    try {
      const res = await fetch(playlistUrl, { headers });
      const text = await res.text();
      const has403 = res.status === 403 || text.includes('403') || text.includes('Forbidden') || text.includes('Access Denied');
      console.log(`Origin: ${origin.padEnd(52)} -> Status: ${res.status} | Length: ${text.length} | Has403: ${has403}`);
      if (res.status !== 200 || has403) {
        console.log('   Response excerpt:', text.slice(0, 200).replace(/\s+/g, ' '));
      }
    } catch (err) {
      console.log(`Origin: ${origin.padEnd(52)} -> ERROR: ${err.message}`);
    }
  }
}

testPlaylist().catch(console.error);

