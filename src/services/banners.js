// Every banner has a small WebP copy in /banners (made by scripts/make-banners.py), named by this hash of its address.
import shapes from '../data/bannerShapes.json';
import { resolveAssetUrl } from './apiBase';

export function bannerKey(name) {
  let hash = 2166136261;
  for (const byte of new TextEncoder().encode(name)) hash = Math.imul(hash ^ byte, 16777619) >>> 0;
  return hash.toString(36);
}

/** Addresses to try for one picture, fastest first, and its shape (width / height) when known. */
export function bannerSources(img) {
  const name = (img || '').trim().replace(/^\/+/, '').replace(/^assets\/(?=upload\/)/, '');
  if (!name) return { urls: [], shape: 0 };
  if (/logo[^/]*$/i.test(name)) return { urls: [], shape: 0, logo: true };
  const original = resolveAssetUrl(img), key = bannerKey(name), shape = shapes[key];
  if (shape === 0) return { urls: [], shape: 0, logo: true };
  if (shape) return { urls: [`/banners/${key}.webp`, original], shape };
  // A banner added later has no copy yet: the host makes a small one the first time it is shown.
  const made = import.meta.env?.PROD && name.startsWith('upload/') && /\.(png|jpe?g|webp)$/i.test(name);
  return { urls: made ? [`/_vercel/image?url=${encodeURIComponent(original)}&w=828&q=75`, original] : [original], shape: 0 };
}

/** For pictures without a copy: is the loaded picture nothing but the logo? Counts its colours on a tiny canvas. */
export function onlyLogo(picture) {
  try {
    const canvas = document.createElement('canvas'), pen = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width = canvas.height = 32;
    pen.fillStyle = '#fff'; pen.fillRect(0, 0, 32, 32);
    pen.imageSmoothingQuality = 'high'; pen.drawImage(picture, 0, 0, 32, 32);
    const { data } = pen.getImageData(0, 0, 32, 32);
    let white = 0, orange = 0, green = 0, other = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (Math.min(r, g, b) > 222) white++;
      else if (r > 215 && g > 70 && g < 190 && b < 150 && r - b > 90) orange++;
      else if (g > 170 && g - b > 50 && g >= r) green++;
      else if (!(r > 215 && g > 140 && b > 150)) other++;
    }
    return white > 1024 * .5 && orange > 1024 * .035 && orange < 1024 * .25 && green > 1024 * .03 && green < 1024 * .25 && other < 1024 * .03;
  } catch { return false; } // a picture from another site cannot be read
}
