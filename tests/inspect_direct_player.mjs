async function main() {
  const url = 'https://player.mediadelivery.net/play/330113/b9a8f623-8205-4d85-8950-7943f48bc72a';
  const res = await fetch(url);
  const text = await res.text();
  console.log('Status:', res.status, 'Length:', text.length);
  const metaTags = text.match(/<meta[^>]+>/gi) || [];
  for (const m of metaTags) {
    if (m.includes('image') || m.includes('thumbnail') || m.includes('poster')) {
      console.log('Meta image tag:', m);
    }
  }
  const imgMatches = text.match(/https?:\/\/[^\s"'><]+\.(jpg|jpeg|png|webp)/gi) || [];
  console.log('Image URLs:', [...new Set(imgMatches)]);
}

main().catch(console.error);

