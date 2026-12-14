const testOrigins = [
  'http://localhost:3001',
  'http://localhost:5173',
  'http://127.0.0.1:3001',
  'http://127.0.0.1:5173',
  'http://10.62.253.232:3001',
  'https://magic-reggae-unto-imagine.trycloudflare.com',
  'https://pratyakshayurveda.in',
  'https://portal.pratyakshayurveda.in',
  'no-referer'
];

const embedUrl = 'https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?autoplay=false';

for (const origin of testOrigins) {
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
  };
  if (origin !== 'no-referer') {
    headers['Referer'] = origin + '/';
  }
  try {
    const res = await fetch(embedUrl, { headers });
    const text = await res.text();
    const has403 = res.status === 403 || text.includes('403') || text.includes('Forbidden') || text.includes('Access Denied');
    console.log(`Origin: ${origin.padEnd(52)} -> Status: ${res.status} | Length: ${text.length} | Has403/Forbidden: ${has403}`);
    if (res.status !== 200 || has403) {
      console.log('   Response excerpt:', text.slice(0, 300).replace(/\s+/g, ' '));
    }
  } catch (err) {
    console.log(`Origin: ${origin.padEnd(52)} -> ERROR: ${err.message}`);
  }
}

