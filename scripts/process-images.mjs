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
const SKIP = new Set([]);
const RETOUCHED = path.join(ROOT, 'assets-source', 'retouched');
/** Supplied already finished on a studio backdrop: resize only, no extra grading. */
const FINISHED = /^(owl-keychain|lily-stem|lily-collection|butterfly|pot|bunny-pot)-/;
/** Owl colourways also get a tight crop for the small swing-tag card in the hero. */
const OWL_TAG = /^owl-keychain-(?!collection)(.+)$/;
/** Lily colourways get a crop of the Best Wishes card for the hero's lily card. */
const LILY_TAG = /^lily-stem-(.+)$/;
/** Bunny pot colourways get a square crop for the hero's little bunny card. */
const BUNNY_TAG = /^bunny-pot-(?!collection)(.+)$/;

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
      const finished = FINISHED.test(name);
      let img = sharp(input)
        .rotate() // respect EXIF orientation
        .resize({ width: Math.min(width, meta.width), withoutEnlargement: true });
      if (finished) {
        await img.webp({ quality: 86, effort: 5 }).toFile(path.join(outDir, `${name}-${suffix}.webp`));
        continue;
      }
      await img
        // Gentle, natural enhancement: slight exposure + saturation lift
        .modulate({ brightness: 1.04, saturation: 1.05 })
        // Mild contrast curve around mid-grey
        .linear(1.06, -7)
        .sharpen({ sigma: suffix === 'sm' ? 0.5 : 0.8, m1: 0.6, m2: 1.2 })
        .webp({ quality: 84, effort: 5 })
        .toFile(path.join(outDir, `${name}-${suffix}.webp`));
    }
    const tag = name.match(OWL_TAG);
    if (tag) {
      // owl + chain, framed for a 0.78 portrait card (source photos are 2000×2000)
      const k = meta.width / 2000;
      await sharp(input)
        .extract({ left: Math.round(270 * k), top: Math.round(40 * k), width: Math.round(1480 * k), height: Math.round(1900 * k) })
        .resize({ width: 420 })
        .webp({ quality: 86, effort: 5 })
        .toFile(path.join(outDir, `owl-tag-${tag[1]}.webp`));
    }
    const lily = name.match(LILY_TAG);
    if (lily) {
      // the card and flower, framed for a portrait hero card (source photos are 2000×2000)
      const k = meta.width / 2000;
      await sharp(input)
        .extract({ left: Math.round(400 * k), top: Math.round(100 * k), width: Math.round(1130 * k), height: Math.round(1860 * k) })
        .resize({ width: 560 })
        .webp({ quality: 86, effort: 5 })
        .toFile(path.join(outDir, `lily-tag-${lily[1]}.webp`));
    }
    const bunny = name.match(BUNNY_TAG);
    if (bunny) {
      const k = meta.width / 2000;
      await sharp(input)
        .extract({ left: Math.round(130 * k), top: Math.round(110 * k), width: Math.round(1740 * k), height: Math.round(1740 * k) })
        .resize({ width: 440 })
        .webp({ quality: 86, effort: 5 })
        .toFile(path.join(outDir, `bunny-tag-${bunny[1]}.webp`));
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
