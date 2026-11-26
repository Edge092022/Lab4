// Tạo 9 ảnh placeholder WebP (≤ 100KB) cho gallery từ client/src/gallery/photos.js.
// Chạy: npm run photos   (cần devDependency `sharp`)
import { mkdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { photos } from '../src/gallery/photos.js';

const OUT_DIR = new URL('../public/photos/', import.meta.url);
const MAX_BYTES = 100 * 1024;
const PALETTE = { nature: ['#1b5e20', '#a5d6a7'], city: ['#1a237e', '#90caf9'], people: ['#4a148c', '#f48fb1'] };

const escape = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function svg({ title, category, width, height }, index) {
  const [from, to] = PALETTE[category];
  const angle = (index * 40) % 360;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs><linearGradient id="g" gradientTransform="rotate(${angle} .5 .5)">
    <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif"
        font-size="56" font-weight="700" fill="#fff">${escape(title)}</text>
</svg>`;
}

await mkdir(OUT_DIR, { recursive: true });
for (const [i, p] of photos.entries()) {
  const file = new URL(p.src.replace('/photos/', ''), OUT_DIR);
  await sharp(Buffer.from(svg(p, i))).webp({ quality: 75 }).toFile(fileURLToPath(file));
  const { size } = await stat(file);
  if (size > MAX_BYTES) throw new Error(`${p.src} = ${size} bytes > 100KB`);
  console.log(`${p.src}  ${(size / 1024).toFixed(1)} KB`);
}
