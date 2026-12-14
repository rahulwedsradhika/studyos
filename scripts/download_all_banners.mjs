import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('database.sqlite');
const uploadDir = path.resolve('public/assets/upload');
fs.mkdirSync(uploadDir, { recursive: true });

async function downloadFile(remoteUrl, localPath) {
  if (fs.existsSync(localPath)) {
    return { status: 'cached', file: path.basename(localPath) };
  }

  try {
    const encodedUrl = encodeURI(remoteUrl);
    const res = await fetch(encodedUrl);
    if (!res.ok) {
      return { status: 'failed', code: res.status, file: path.basename(localPath) };
    }
    const arrayBuf = await res.arrayBuffer();
    fs.writeFileSync(localPath, Buffer.from(arrayBuf));
    return { status: 'downloaded', size: arrayBuf.byteLength, file: path.basename(localPath) };
  } catch (err) {
    return { status: 'error', error: err.message, file: path.basename(localPath) };
  }
}

async function main() {
  console.log('--- STARTING PROACTIVE BANNER ASSET DOWNLOAD ---');

  const seriesImgs = db.prepare('SELECT img FROM test_series WHERE img IS NOT NULL').all().map(r => r.img);
  const courseImgs = db.prepare('SELECT img FROM courses WHERE img IS NOT NULL').all().map(r => r.img);
  const paperImgs = db.prepare('SELECT img FROM test_papers WHERE img IS NOT NULL').all().map(r => r.img);

  const allImgs = [...new Set([...seriesImgs, ...courseImgs, ...paperImgs])];
  console.log(`Total unique images referenced in database: ${allImgs.length}`);

  let downloadedCount = 0;
  let cachedCount = 0;
  let failedCount = 0;

  // Concurrency pool
  const concurrency = 6;
  const queue = [...allImgs];

  async function worker() {
    while (queue.length > 0) {
      const imgPath = queue.shift();
      if (!imgPath) break;

      const cleanFilename = imgPath.replace(/^\/?upload\//, '');
      const localFile = path.join(uploadDir, cleanFilename);
      const remoteUrl = `https://portal.pratyakshayurveda.in/upload/${cleanFilename}`;

      const res = await downloadFile(remoteUrl, localFile);
      if (res.status === 'downloaded') {
        downloadedCount++;
        if (downloadedCount % 10 === 0) console.log(`Downloaded ${downloadedCount}: ${res.file} (${res.size} bytes)`);
      } else if (res.status === 'cached') {
        cachedCount++;
      } else {
        failedCount++;
        // console.log(`Failed ${res.file}: status=${res.code || res.error}`);
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  console.log('\n--- DOWNLOAD SUMMARY ---');
  console.log(`Cached: ${cachedCount}`);
  console.log(`Downloaded: ${downloadedCount}`);
  console.log(`Failed/Unavailable on remote: ${failedCount}`);
  console.log(`Total processed: ${allImgs.length}`);
}

main().catch(console.error);

