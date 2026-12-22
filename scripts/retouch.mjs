/**
 * Premium retouch pass → assets-source/retouched/<name>.png
 *
 *  1. Removes the home background (local AI matting, no upload) and places each
 *     piece on a warm studio backdrop with a soft contact shadow.
 *  2. Pieces that aren't hand-held are re-centred for a cleaner composition.
 *  3. Privacy: photographs of people inside the photo-frame products are covered
 *     with a pastel "your photo here" illustration, fitted to the frame's angle.
 *
 * The handmade products themselves are never altered.
 * Run: npm run retouch   (then npm run images)
 */
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { readFile, mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { isolateOwl } from './owl-isolate.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'assets-source', 'originals', 'products');
const OUT = path.join(ROOT, 'assets-source', 'retouched');
/** Transparent product cut-outs, used by scripts/scenes.mjs for styled campaign images */
const CUTS = path.join(ROOT, 'assets-source', 'cutouts');

/**
 * mode 'keep'   – keep original framing (a hand reaches in from the edge)
 * mode 'center' – re-centre the cut-out piece on a fresh canvas
 * photos        – quads [TL, TR, BR, BL] in original pixels to cover with illustration
 */
const JOBS = [
  {
    name: 'blue-lily-stem',
    mode: 'keep',
    // the gift card is a clean shape: keep it whole, punch its hanging hole, and allow only the leaves outside it
    shapes: {
      force: '<path d="M327,390 A213,168 0 0 1 753,390 L756,560 L770,1528 L297,1538 Z"/>',
      clear: '<ellipse cx="641" cy="325" rx="58" ry="30" transform="rotate(22 641 325)"/>',
      allow: '<polygon points="250,290 955,290 955,548 762,548 762,518 330,518 330,500 250,500"/>',
      skin: [758, 505, 815, 565], // a fingertip peeks out under the leaf: keep only the green leaf here
    },
  },
  {
    name: 'yellow-lily-stem',
    mode: 'keep',
    shapes: {
      force: '<path d="M215,297 A289,274 0 0 1 792,297 L805,1600 L292,1600 Z"/>',
      clear: '<ellipse cx="646" cy="220" rx="104" ry="52" transform="rotate(50 646 220)"/>',
      allow: '<rect x="0" y="385" width="815" height="1215"/><rect x="815" y="350" width="356" height="215"/><rect x="214" y="0" width="601" height="385"/>',
    },
  },
  { name: 'bunny-blossom-pot', mode: 'keep' },
  // held in a palm: isolated by colour instead of the generic remover (see owl-isolate.mjs)
  { name: 'owl-keychain', mode: 'center', canvas: [1200, 1500], fill: 0.66, isolate: isolateOwl },
  { name: 'butterfly-keychain', mode: 'center', canvas: [1200, 1500], fill: 0.62 },
  { name: 'golden-heart-pot-table', mode: 'center', canvas: [1200, 1500], fill: 0.72 },
  {
    name: 'name-photo-stand',
    mode: 'keep',
    braid: 'pink',
    tuck: 6,
    photos: [{ quad: [[838, 183], [1126, 124], [1238, 598], [977, 644]], scene: 0 }],
  },
  {
    name: 'family-photo-frame',
    mode: 'keep',
    braid: 'tan',
    photos: [
      { quad: [[380, 120], [612, 228], [456, 482], [268, 357]], scene: 1 },
      { quad: [[687, 278], [949, 455], [796, 727], [530, 551]], scene: 0 },
      { quad: [[1045, 500], [1229, 594], [1088, 889], [891, 786]], scene: 2 },
    ],
  },
];

/* ── pastel "your photo here" scenes, drawn in a 100×100 box ─────────── */
const SCENES = [
  // 0: rolling hills, sun and a heart
  `<rect width="100" height="100" fill="url(#sky)"/>
   <circle cx="72" cy="26" r="9" fill="#F3CD92" opacity=".95"/>
   <path d="M0 70 Q25 52 50 66 T100 60 V100 H0Z" fill="#C3CFB5"/>
   <path d="M0 82 Q30 66 60 80 T100 76 V100 H0Z" fill="#A6B39B"/>
   <path d="M50 58 C42 50 32 44 36 36 C39 30 47 31 50 37 C53 31 61 30 64 36 C68 44 58 50 50 58Z" fill="none" stroke="#C98F91" stroke-width="2.2" stroke-linejoin="round"/>`,
  // 1: blush arch with flowers
  `<rect width="100" height="100" fill="url(#sky2)"/>
   <path d="M22 100 V46 A28 28 0 0 1 78 46 V100Z" fill="#FFF8F1" opacity=".85"/>
   <g fill="#E8B4B2"><circle cx="38" cy="70" r="5"/><circle cx="62" cy="64" r="6"/><circle cx="50" cy="78" r="4.5"/></g>
   <g fill="#C5A46D"><circle cx="38" cy="70" r="1.8"/><circle cx="62" cy="64" r="2"/><circle cx="50" cy="78" r="1.6"/></g>
   <path d="M38 75 V96 M62 70 V96 M50 82 V96" stroke="#8FA182" stroke-width="1.6"/>
   <path d="M50 30 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#C5A46D"/>`,
  // 2: sage with sparkles and a little bloom
  `<rect width="100" height="100" fill="url(#sky3)"/>
   <circle cx="50" cy="48" r="20" fill="#FFF8F1" opacity=".7"/>
   <g transform="translate(50 48)">
     <g fill="#EBCBC8">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="5" ry="9" transform="rotate(${a}) translate(0 -9)"/>`).join('')}</g>
     <circle r="4.5" fill="#C5A46D"/>
   </g>
   <path d="M20 22 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z M80 76 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2z" fill="#C5A46D"/>
   <path d="M0 86 Q50 76 100 86 V100 H0Z" fill="#B7C4A8"/>`,
];
const DEFS = `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4D6D0"/><stop offset="1" stop-color="#FBF3E8"/></linearGradient>
  <linearGradient id="sky2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EBCBC8"/><stop offset="1" stop-color="#F7E6D6"/></linearGradient>
  <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4EADB"/><stop offset="1" stop-color="#F6F1E6"/></linearGradient>
  <linearGradient id="gloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>`;

function photoOverlay(width, height, photos) {
  const parts = photos.map(({ quad, scene }, i) => {
    const [tl, tr, br, bl] = quad;
    // affine map from 100×100 box using TL, TR and BL corners
    const a = (tr[0] - tl[0]) / 100, b = (tr[1] - tl[1]) / 100;
    const c = (bl[0] - tl[0]) / 100, d = (bl[1] - tl[1]) / 100;
    const poly = quad.map((p) => p.join(',')).join(' ');
    return `<clipPath id="q${i}"><polygon points="${poly}"/></clipPath>
      <g clip-path="url(#q${i})">
        <polygon points="${poly}" fill="#F6EEE2"/>
        <g transform="matrix(${a} ${b} ${c} ${d} ${tl[0]} ${tl[1]})">
          ${SCENES[scene]}
          <text x="50" y="94" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="6.5" fill="#6B5850" opacity=".85">your photo here</text>
          <rect width="100" height="100" fill="url(#gloss)"/>
        </g>
      </g>`;
  });
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${DEFS}${parts.join('')}</svg>`);
}

function backdrop(W, H) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <radialGradient id="g" cx="50%" cy="40%" r="78%">
        <stop offset="0" stop-color="#FFFDF8"/><stop offset=".55" stop-color="#F7EFE4"/><stop offset="1" stop-color="#EBDCCF"/>
      </radialGradient>
      <radialGradient id="b" cx="85%" cy="10%" r="55%"><stop offset="0" stop-color="#EBCBC8" stop-opacity=".45"/><stop offset="1" stop-color="#EBCBC8" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" fill="url(#b)"/>
  </svg>`);
}

/** Snap soft, uncertain mask values so semi-transparent "ghost" areas disappear, keeping fuzzy edges. */
async function cleanAlpha(rgba) {
  const { data, info } = await sharp(rgba).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) {
    const a = data[i] / 255;
    const t = Math.min(1, Math.max(0, (a - 0.4) / 0.3));
    data[i] = Math.round(t * t * (3 - 2 * t) * 255);
  }
  return sharp(data, { raw: info }).png().toBuffer();
}

async function shadowOf(cut, W, H, dx, dy, blur, opacity) {
  const brown = await sharp(cut).ensureAlpha().linear([0, 0, 0], [60, 44, 36]).png().toBuffer();
  const blurred = await sharp(brown).blur(blur).png().toBuffer();
  const faded = await sharp(blurred)
    .composite([{ input: Buffer.from(`<svg width="${W}" height="${H}"><rect width="100%" height="100%" fill="rgba(0,0,0,${opacity})"/></svg>`), blend: 'dest-in' }])
    .png()
    .toBuffer();
  return { input: faded, left: dx, top: dy };
}

/** alpha = clear ? 0 : max(force, cutout limited to allow) */
async function applyShapes(orig, cut, { width: W, height: H }, { force = '', clear = '', allow, skin }) {
  const mask = async (shapes, fallback) =>
    shapes || fallback
      ? sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#000"/><g fill="#fff">${shapes || `<rect width="100%" height="100%"/>`}</g></svg>`))
          .greyscale().raw().toBuffer()
      : null;
  const [f, c, a] = await Promise.all([mask(force), mask(clear), mask(allow, !allow)]);
  const px = await sharp(cut).ensureAlpha().raw().toBuffer();
  const src = await sharp(orig).ensureAlpha().raw().toBuffer();
  const k = (m) => m.length / (W * H);
  for (let i = 0, j = 3; i < W * H; i++, j += 4) {
    const lim = Math.min(px[j], a[i * k(a)]);
    const fv = f[i * k(f)];
    if (c[i * k(c)] > 127) {
      // hole: only the colourful product (petals) may show through, never the grey wall behind
      const sat = Math.max(src[j - 3], src[j - 2], src[j - 1]) - Math.min(src[j - 3], src[j - 2], src[j - 1]);
      px[j] = sat > 70 ? lim : 0;
      continue;
    }
    if (fv > lim) {
      // forced (card) area: true colours come from the original photo
      px[j - 3] = src[j - 3]; px[j - 2] = src[j - 2]; px[j - 1] = src[j - 1];
    }
    px[j] = Math.max(lim, fv);
    if (skin) {
      const x = i % W, y = (i / W) | 0;
      const [r, g, b] = [src[j - 3], src[j - 2], src[j - 1]];
      if (x >= skin[0] && x <= skin[2] && y >= skin[1] && y <= skin[3] && !(g > r + 5)) px[j] = 0;
    }
  }
  return sharp(px, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
}

/* ── photo-slot replacement ─────────────────────────────────────────── */

const expandQuad = (q, e) => {
  const cx = q.reduce((s, p) => s + p[0], 0) / 4;
  const cy = q.reduce((s, p) => s + p[1], 0) / 4;
  return q.map(([x, y]) => {
    const dx = x - cx, dy = y - cy, len = Math.hypot(dx, dy);
    return [x + (dx / len) * e * 1.41, y + (dy / len) * e * 1.41];
  });
};

function inPoly([x, y], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Colour of the frame's own border, so its fuzzy edge can be laid back over the new picture. */
const BRAID = {
  pink: (r, g, b) => (r > 85 && r - g > 40 && b > 35 && r > b + 10) || (b > r + 30 && b > 90), // pink braid + blue flowers
  tan: (r, g, b) => r > 140 && g > 105 && b > 60 && b < 175 && r - b > 45 && r - g < 60 && r - g > 12,
};

async function coverPhotos(orig, cut, meta, job) {
  const { width: W, height: H } = meta;
  const src = await sharp(orig).ensureAlpha().raw().toBuffer();
  const out = await sharp(cut).ensureAlpha().raw().toBuffer();
  const isBraid = BRAID[job.braid];
  const E = job.tuck ?? 10;

  const forEachIn = (poly, fn) => {
    const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(H, Math.ceil(Math.max(...ys))); y++)
      for (let x = Math.max(0, Math.floor(Math.min(...xs))); x < Math.min(W, Math.ceil(Math.max(...xs))); x++)
        if (inPoly([x + 0.5, y + 0.5], poly)) fn((y * W + x) * 4, x, y);
  };

  // 1. the whole frame area comes from the original, fully opaque (the cut-out mask is unreliable on printed photos)
  for (const { quad } of job.photos)
    forEachIn(expandQuad(quad, 34), (i) => {
      out[i] = src[i]; out[i + 1] = src[i + 1]; out[i + 2] = src[i + 2]; out[i + 3] = 255;
    });

  // 2. the illustration, slightly larger than the opening so it slides under the border
  const grown = job.photos.map((p) => ({ ...p, quad: expandQuad(p.quad, E) }));
  const covered = await sharp(out, { raw: { width: W, height: H, channels: 4 } })
    .composite([{ input: photoOverlay(W, H, grown) }])
    .raw()
    .toBuffer();

  // 3. lay the border's fuzzy inner edge back on top
  for (const { quad } of job.photos) {
    const inner = expandQuad(quad, -3);
    forEachIn(expandQuad(quad, E + 1), (i, x, y) => {
      if (inPoly([x + 0.5, y + 0.5], inner)) return;
      if (isBraid(src[i], src[i + 1], src[i + 2])) {
        covered[i] = src[i]; covered[i + 1] = src[i + 1]; covered[i + 2] = src[i + 2]; covered[i + 3] = 255;
      }
    });
  }
  return sharp(covered, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
}

await mkdir(OUT, { recursive: true });
await mkdir(CUTS, { recursive: true });

const only = process.argv.slice(2);
for (const job of JOBS.filter((j) => !only.length || only.includes(j.name))) {
  const file = path.join(SRC, `${job.name}.jpeg`);
  const orig = await readFile(file);
  const meta = await sharp(orig).metadata();
  let cut;
  if (job.isolate) cut = await job.isolate(orig);
  else {
    const tmp = path.join(os.tmpdir(), `soulmade-cut-${job.name}.png`);
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'cutout.mjs'), file, tmp], { stdio: 'ignore' });
    cut = await cleanAlpha(await readFile(tmp));
  }
  if (job.shapes) cut = await applyShapes(orig, cut, meta, job.shapes);

  if (job.photos) cut = await coverPhotos(orig, cut, meta, job);
  await sharp(cut).png({ compressionLevel: 9 }).toFile(path.join(CUTS, `${job.name}.png`));

  let W = meta.width, H = meta.height, left = 0, top = 0;
  if (job.mode === 'center') {
    const trimmed = await sharp(cut).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
    [W, H] = job.canvas;
    const scale = Math.min((W * job.fill) / trimmed.info.width, (H * job.fill) / trimmed.info.height);
    cut = await sharp(trimmed.data).resize(Math.round(trimmed.info.width * scale)).png().toBuffer();
    const m = await sharp(cut).metadata();
    left = Math.round((W - m.width) / 2);
    top = Math.round((H - m.height) / 2 + H * 0.02);
    cut = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: cut, left, top }]).png().toBuffer();
  }

  const softShadow = await shadowOf(cut, W, H, Math.round(W * 0.012), Math.round(H * 0.022), 30, 0.32);
  const contact = await shadowOf(cut, W, H, 0, Math.round(H * 0.006), 8, 0.18);

  await sharp(backdrop(W, H))
    .composite([softShadow, contact, { input: cut }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(OUT, `${job.name}.png`));
  console.log(`✓ ${job.name}`);
}
