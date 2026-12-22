/**
 * Prepares the artist's original photographs for the web.
 *
 * Originals live untouched in assets-source/originals/; retouched masters (see
 * scripts/retouch.mjs) in assets-source/retouched/ are used instead when present. This script writes
 * web-ready copies to public/images/. Enhancement is deliberately gentle:
 * a small lift in exposure and contrast, a touch of clarity, and sharpening.
 * It never changes product shapes or designs, and keeps colour shifts minimal so
 * each handmade piece still looks like itself.
 *
 * Logo: the original file is copied as-is. The only extra file is a version
 * with the uniform white margin trimmed for compact placements (nav, footer).
 * The artwork itself is never redrawn or recoloured.
 *
 * To swap in a new logo: replace assets-source/originals/logo-original.(jpeg|png)
 * and run `npm run images`.
 */
import sharp from 'sharp';
import { readdir, mkdir, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'assets-source', 'originals');
const OUT = path.join(ROOT, 'public', 'images');

const SIZES = [
  { suffix: 'sm', width: 640 },
  { suffix: 'lg', width: 1400 },
];

/** Photos not used on the site (e.g. a retouch that didn't come out cleanly). */
const SKIP = new Set(['golden-heart-pot-hand']);
const RETOUCHED = path.join(ROOT, 'assets-source', 'retouched');

async function processProducts() {
  const srcDir = path.join(SRC, 'products');
  const outDir = path.join(OUT, 'products');
  await mkdir(outDir, { recursive: true });

  const files = (await readdir(srcDir)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  for (const file of files) {
    const name = path.parse(file).name;
    if (SKIP.has(name)) continue;
    // prefer the premium retouched master (studio backdrop, privacy edits) when it exists
    const retouched = path.join(RETOUCHED, `${name}.png`);
    const input = existsSync(retouched) ? retouched : path.join(srcDir, file);
    const meta = await sharp(input).metadata();

    for (const { suffix, width } of SIZES) {
      await sharp(input)
        .rotate() // respect EXIF orientation
        .resize({ width: Math.min(width, meta.width), withoutEnlargement: true })
        // Gentle, natural enhancement: slight exposure + saturation lift
        .modulate({ brightness: 1.04, saturation: 1.05 })
        // Mild contrast curve around mid-grey
        .linear(1.06, -7)
        .sharpen({ sigma: suffix === 'sm' ? 0.5 : 0.8, m1: 0.6, m2: 1.2 })
        .webp({ quality: 84, effort: 5 })
        .toFile(path.join(outDir, `${name}-${suffix}.webp`));
    }
    console.log(`✓ ${name} (${meta.width}×${meta.height})${input === retouched ? ' [retouched]' : ''}`);
  }
}

async function processLogo() {
  const outDir = path.join(OUT, 'logo');
  await mkdir(outDir, { recursive: true });
  const candidates = ['logo-original.png', 'logo-original.jpeg', 'logo-original.jpg', 'logo-original.webp'];
  const src = candidates.map((c) => path.join(SRC, c)).find((p) => existsSync(p));
  if (!src) throw new Error('No logo found in assets-source/originals/');

  const ext = path.extname(src).toLowerCase().replace('.jpeg', '.jpg');
  // Untouched original, served as-is
  await copyFile(src, path.join(outDir, `logo${ext}`));
  // Same artwork, uniform white border trimmed (no other change), lossless PNG
  await sharp(src)
    .trim({ background: '#ffffff', threshold: 12 })
    .extend({ top: 24, bottom: 24, left: 24, right: 24, background: '#ffffff' })
    .resize({ width: 720, withoutEnlargement: true })
    .png({ compressionLevel: 9, palette: true, quality: 95 })
    .toFile(path.join(outDir, 'logo-trimmed.png'));
  // Favicon-size copy of the full logo
  await sharp(src).resize(256, 256, { fit: 'contain', background: '#ffffff' }).png().toFile(path.join(ROOT, 'public', 'favicon.png'));
  console.log(`✓ logo (${path.basename(src)})`);
}

await processProducts();
await processLogo();
