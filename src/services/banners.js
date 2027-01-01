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
  const original = resolveAssetUrl(img), key = bannerKey(name), shape = shapes[key];
  if (shape) return { urls: [`/banners/${key}.webp`, original], shape };
  // A banner added later has no copy yet: the host makes a small one the first time it is shown.
  const made = import.meta.env?.PROD && name.startsWith('upload/') && /\.(png|jpe?g|webp)$/i.test(name);
  return { urls: made ? [`/_vercel/image?url=${encodeURIComponent(original)}&w=828&q=75`, original] : [original], shape: 0 };
}
