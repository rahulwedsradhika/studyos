import { 
  normalizeVideoSource, 
  extractBunnyIdFromUrl, 
  assessOriginAuthorization,
  getDirectPlayUrl,
  getThumbnailUrl
} from '../src/utils/videoSourceNormalization.js';

function assert(condition, desc) {
  if (!condition) {
    console.error(`❌ FAIL: ${desc}`);
    process.exit(1);
  }
  console.log(`✅ PASS: ${desc}`);
}

// 0. getDirectPlayUrl and getThumbnailUrl
assert(
  getDirectPlayUrl('58d65542-883a-4fdb-971f-51bc7eea7581') === 'https://player.mediadelivery.net/play/330113/58d65542-883a-4fdb-971f-51bc7eea7581',
  'getDirectPlayUrl builds official Bunny standalone player URL'
);

assert(
  getThumbnailUrl('58d65542-883a-4fdb-971f-51bc7eea7581') === '/api/video/thumbnail/58d65542-883a-4fdb-971f-51bc7eea7581',
  'getThumbnailUrl returns proxy endpoint'
);

// 1. extractBunnyIdFromUrl
assert(
  extractBunnyIdFromUrl('https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?autoplay=false') === 'b9a8f623-8205-4d85-8950-7943f48bc72a',
  'Extracts UUID from standard Bunny embed URL'
);

assert(
  extractBunnyIdFromUrl('https://player.mediadelivery.net/play/330113/58d65542-883a-4fdb-971f-51bc7eea7581') === '58d65542-883a-4fdb-971f-51bc7eea7581',
  'Extracts UUID from direct play URL'
);

assert(
  extractBunnyIdFromUrl('https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?token=xyz123&expires=9999999999') === 'b9a8f623-8205-4d85-8950-7943f48bc72a',
  'Extracts UUID when signed token params are present'
);

// 2. normalizeVideoSource - Priority 1: Backend secureEmbedUrl with parameters preserved
const signedUrl = 'https://iframe.mediadelivery.net/embed/330113/b9a8f623-8205-4d85-8950-7943f48bc72a?token=abc&expires=12345';
const res1 = normalizeVideoSource({ secureEmbedUrl: signedUrl });
assert(res1.type === 'embed', 'res1 is embed');
assert(res1.url === signedUrl, 'res1 preserved all tokens and query params without tampering');
assert(res1.isAuthorizedProvider === true, 'res1 verified provider hostname');
assert(res1.bunnyId === 'b9a8f623-8205-4d85-8950-7943f48bc72a', 'res1 bunnyId identified');
assert(res1.directPlayUrl === 'https://player.mediadelivery.net/play/330113/b9a8f623-8205-4d85-8950-7943f48bc72a', 'res1 has directPlayUrl');
assert(res1.thumbnailUrl === '/api/video/thumbnail/b9a8f623-8205-4d85-8950-7943f48bc72a', 'res1 has thumbnailUrl');

// 3. normalizeVideoSource - Priority 2: Direct src iframe
const srcEmbed = 'https://iframe.mediadelivery.net/embed/330113/a67d62aa-fc39-473f-b3a7-a82d240aa892?autoplay=false';
const res2 = normalizeVideoSource({ src: srcEmbed });
assert(res2.type === 'embed', 'res2 is embed');
assert(res2.url === srcEmbed, 'res2 matches src');
assert(res2.bunnyId === 'a67d62aa-fc39-473f-b3a7-a82d240aa892', 'res2 bunnyId');
assert(res2.directPlayUrl === 'https://player.mediadelivery.net/play/330113/a67d62aa-fc39-473f-b3a7-a82d240aa892', 'res2 directPlayUrl');

// 4. normalizeVideoSource - Priority 3: authentic bunnyId
const res3 = normalizeVideoSource({ bunnyId: '7068f6a4-2b16-43a7-b097-eea2484b259b' });
assert(res3.type === 'embed', 'res3 is embed');
assert(res3.url === 'https://iframe.mediadelivery.net/embed/330113/7068f6a4-2b16-43a7-b097-eea2484b259b?autoplay=false', 'res3 constructed documented embed');
assert(res3.directPlayUrl === 'https://player.mediadelivery.net/play/330113/7068f6a4-2b16-43a7-b097-eea2484b259b', 'res3 directPlayUrl');

// 5. normalizeVideoSource - Priority 4: native mp4 fallback
const mp4Url = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
const res4 = normalizeVideoSource({ src: mp4Url });
assert(res4.type === 'native', 'res4 is native');
assert(res4.url === mp4Url, 'res4 url matches');

// 6. assessOriginAuthorization
const authLocalhost = assessOriginAuthorization('localhost');
assert(authLocalhost.isAuthorized === true, 'localhost is authorized');
assert(authLocalhost.isLocalhost === true, 'localhost detected as localhost');

const authProd = assessOriginAuthorization('portal.pratyakshayurveda.in');
assert(authProd.isAuthorized === true, 'portal.pratyakshayurveda.in is authorized');

const authIp = assessOriginAuthorization('127.0.0.1');
assert(authIp.isAuthorized === false, '127.0.0.1 is not authorized by Bunny Stream by default');
assert(authIp.isLoopbackIp === true, '127.0.0.1 detected as loopback');
assert(authIp.suggestedAction === 'switch_to_localhost', '127.0.0.1 suggests switch_to_localhost');

const authLan = assessOriginAuthorization('10.62.253.232');
assert(authLan.isAuthorized === false, 'LAN IP is not authorized by Bunny Stream by default');
assert(authLan.isLanIp === true, 'LAN IP detected as LAN IP');

const authPreview = assessOriginAuthorization('magic-reggae-unto-imagine.trycloudflare.com');
assert(authPreview.isAuthorized === false, 'trycloudflare is not authorized by Bunny Stream by default');
assert(authPreview.isPreview === true, 'Preview tunnel detected');

console.log('\n🎉 ALL VIDEO NORMALIZATION & ORIGIN AUTHORIZATION TESTS PASSED!\n');

