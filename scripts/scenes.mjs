/**
 * Premium styled "campaign" scenes built around the REAL handmade products.
 *
 * Each scene places a genuine product cut-out (assets-source/cutouts/, made by
 * `npm run retouch`) on a designed set: pedestals, arches, gift boxes, ribbons,
 * petals and soft studio light. The products themselves are never redrawn or
 * altered; only the set around them is designed.
 *
 * Output: public/images/products/scene-*-{sm,lg}.webp
 * Run: npm run scenes
 */
import sharp from 'sharp';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const CUTS = path.join(ROOT, 'assets-source', 'cutouts');
const OUT = path.join(ROOT, 'public', 'images', 'products');

/* ── cut-out helpers ────────────────────────────────────────────────── */

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, max ? d / max : 0, max];
}

/** Keep only the largest connected shapes (drops stray specks after edits). */
function keepLargest(px, W, H, minShare = 0.04) {
  const seen = new Int32Array(W * H).fill(-1);
  const sizes = [];
  const stack = [];
  for (let start = 0; start < W * H; start++) {
    if (seen[start] !== -1 || px[start * 4 + 3] < 100) continue;
    const id = sizes.length;
    let n = 0;
    stack.push(start);
    seen[start] = id;
    while (stack.length) {
      const p = stack.pop();
      n++;
      const x = p % W, y = (p / W) | 0;
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
        if (q >= 0 && seen[q] === -1 && px[q * 4 + 3] >= 100) {
          seen[q] = id;
          stack.push(q);
        }
      }
    }
    sizes.push(n);
  }
  const biggest = Math.max(...sizes);
  for (let p = 0; p < W * H; p++) {
    const id = seen[p];
    if (id === -1 ? px[p * 4 + 3] > 0 && px[p * 4 + 3] < 100 : sizes[id] < biggest * minShare) px[p * 4 + 3] = 0;
  }
}

async function loadCut(name, { removeSkin = false, mask = null, minShare = 0.04 } = {}) {
  const { data, info } = await sharp(path.join(CUTS, `${name}.png`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  if (mask) {
    // judge each pixel by the ORIGINAL photo's colours (the cut-out is colour graded)
    const orig = await sharp(path.join(ROOT, 'assets-source', 'originals', 'products', `${name}.jpeg`)).resize(W, H).removeAlpha().raw().toBuffer();
    for (let p = 0; p < W * H; p++) {
      if (!data[p * 4 + 3]) continue;
      if (!mask(p % W, (p / W) | 0, orig[p * 3], orig[p * 3 + 1], orig[p * 3 + 2])) data[p * 4 + 3] = 0;
    }
  }
  if (removeSkin) {
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i + 3]) continue;
      const [h, s, v] = rgbToHsv(data[i], data[i + 1], data[i + 2]);
      if (h >= 4 && h <= 38 && s >= 0.18 && s <= 0.8 && v >= 0.12) data[i + 3] = 0;
    }
  }
  keepLargest(data, W, H, minShare);
  const trimmed = await sharp(data, { raw: info }).png().trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  return trimmed;
}



async function placed(cut, height) {
  const buf = await sharp(cut.data).resize({ height }).png().toBuffer();
  const m = await sharp(buf).metadata();
  return { buf, w: m.width, h: m.height };
}

/** Soft shadow from the product's own silhouette. */
async function castShadow(buf, { blur = 22, opacity = 0.28, color = [73, 55, 47] } = {}) {
  const m = await sharp(buf).metadata();
  const pad = blur * 3;
  const tinted = await sharp(buf).ensureAlpha().linear([0, 0, 0], color).png().toBuffer();
  const padded = await sharp(tinted)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .blur(blur)
    .png()
    .toBuffer();
  const faded = await sharp(padded)
    .composite([{ input: Buffer.from(`<svg width="${m.width + pad * 2}" height="${m.height + pad * 2}"><rect width="100%" height="100%" fill="rgba(0,0,0,${opacity})"/></svg>`), blend: 'dest-in' }])
    .png()
    .toBuffer();
  return { buf: faded, pad };
}

/* ── set pieces (SVG) ────────────────────────────────────────────────── */

const svg = (W, H, body, defs = '') =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
  <filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="b20" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20"/></filter>
  <filter id="b40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .29 0 0 0 0 .21 0 0 0 0 .18 0 0 0 .055 0"/></filter>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3E3B9"/><stop offset=".45" stop-color="#C5A46D"/><stop offset="1" stop-color="#8E6D3A"/></linearGradient>
  <linearGradient id="goldV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8E6D3A"/><stop offset=".35" stop-color="#F3E3B9"/><stop offset=".6" stop-color="#C5A46D"/><stop offset="1" stop-color="#7E5F30"/></linearGradient>
  ${defs}</defs>${body}</svg>`);

function room(W, H, { floorY, wallTop = '#F4DCD6', wallBottom = '#F9EDE5', floorTop = '#EEDFD2', floorBottom = '#E3CDBE' }) {
  return `
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wallTop}"/><stop offset="1" stop-color="${wallBottom}"/></linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${floorTop}"/><stop offset="1" stop-color="${floorBottom}"/></linearGradient>
  <radialGradient id="vignette" cx="50%" cy="45%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#49372F" stop-opacity=".16"/></radialGradient>
  <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
}
const roomBody = (W, H, floorY) =>
  `<rect width="${W}" height="${H}" fill="url(#wall)"/><rect y="${floorY}" width="${W}" height="${H - floorY}" fill="url(#floor)"/>
   <rect y="${floorY - 2}" width="${W}" height="4" fill="#fff" opacity=".35"/>`;

const arch = (cx, w, top, bottom, fill, stroke = '#C5A46D') =>
  `<path d="M${cx - w / 2} ${bottom} V${top + w / 2} A${w / 2} ${w / 2} 0 0 1 ${cx + w / 2} ${top + w / 2} V${bottom}Z" fill="${fill}"/>
   <path d="M${cx - w / 2} ${bottom} V${top + w / 2} A${w / 2} ${w / 2} 0 0 1 ${cx + w / 2} ${top + w / 2} V${bottom}" fill="none" stroke="${stroke}" stroke-width="2" opacity=".5"/>`;

let plinthId = 0;
function plinth(cx, topY, rx, ry, height, [light, mid, dark] = ['#FFF8F2', '#F1DFD6', '#D9BFB3']) {
  const id = `pl${plinthId++}`;
  return {
    defs: `<linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dark}"/><stop offset=".3" stop-color="${mid}"/><stop offset=".55" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
           <radialGradient id="${id}t" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${mid}"/></radialGradient>`,
    body: `<ellipse cx="${cx + 30}" cy="${topY + height}" rx="${rx * 1.25}" ry="${ry * 0.9}" fill="#49372F" opacity=".22" filter="url(#b40)"/>
           <path d="M${cx - rx} ${topY} V${topY + height} A${rx} ${ry} 0 0 0 ${cx + rx} ${topY + height} V${topY}Z" fill="url(#${id}b)"/>
           <ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}" fill="url(#${id}t)"/>
           <ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/>`,
  };
}

const petal = (x, y, rot, s, c = '#E8B4B2') =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 C10 -14 26 -14 32 0 C26 12 10 12 0 0Z" fill="${c}"/><path d="M2 0 C12 -2 22 -2 30 0" stroke="#fff" stroke-opacity=".5" stroke-width="1" fill="none"/></g>`;
const sparkle = (x, y, s, c = '#C5A46D', o = 0.9) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 C1 -3 3 -1 10 0 C3 1 1 3 0 10 C-1 3 -3 1 -10 0 C-3 -1 -1 -3 0 -10Z" fill="${c}" opacity="${o}"/>`;
const windowLight = (W, H, x = 0.55) =>
  `<g opacity=".5" filter="url(#b40)"><polygon points="${W * x},0 ${W * (x + 0.18)},0 ${W * (x - 0.1)},${H} ${W * (x - 0.3)},${H}" fill="url(#beam)"/>
   <polygon points="${W * (x + 0.24)},0 ${W * (x + 0.32)},0 ${W * (x + 0.02)},${H} ${W * (x - 0.08)},${H}" fill="url(#beam)"/></g>`;
const finish = (W, H) => `<rect width="${W}" height="${H}" fill="url(#vignette)"/><rect width="${W}" height="${H}" filter="url(#grain)"/>`;

async function save(name, W, H, layers) {
  const png = await sharp({ create: { width: W, height: H, channels: 4, background: '#F6EBE2' } }).composite(layers).png().toBuffer();
  for (const [suffix, width, q] of [['lg', 1400, 86], ['sm', 640, 84]]) {
    await sharp(png).resize({ width: Math.min(width, W) }).sharpen({ sigma: 0.5 }).webp({ quality: q, effort: 5 }).toFile(path.join(OUT, `${name}-${suffix}.webp`));
  }
  console.log(`✓ ${name}`);
}

/* ── scenes ─────────────────────────────────────────────────────────── */

/** A single piece on a pedestal under an arch. */
async function pedestalScene(name, cutName, { height = 720, W = 1200, H = 1500, petals = true } = {}) {
  const floorY = 1080, topY = 1110;
  const pl = plinth(W / 2, topY, 330, 62, 520);
  const cut = await loadCut(cutName);
  const p = await placed(cut, height);
  const left = Math.round(W / 2 - p.w / 2);
  const top = Math.round(topY + 18 - p.h);
  const sh = await castShadow(p.buf, { blur: 26, opacity: 0.22 });

  const back = svg(W, H, `${roomBody(W, H, floorY)}${arch(W / 2, 760, 150, floorY, '#F0CFCB')}${windowLight(W, H)}${pl.body}
    <ellipse cx="${W / 2}" cy="${topY + 8}" rx="${p.w * 0.42}" ry="22" fill="#49372F" opacity=".35" filter="url(#b8)"/>`, room(W, H, { floorY }) + pl.defs);
  const front = svg(W, H, `${petals ? petal(W / 2 - 300, topY + 10, -20, 1.3) + petal(W / 2 + 210, topY + 24, 30, 1.1, '#C98F91') + petal(W / 2 + 120, topY - 4, 160, 0.9) + petal(170, 1360, 40, 1.5) + petal(980, 1420, -30, 1.4, '#C98F91') : ''}
    ${sparkle(250, 330, 2.2)}${sparkle(960, 420, 1.6)}${sparkle(880, 230, 1.1, '#C98F91')}${finish(W, H)}`);

  await save(name, W, H, [
    { input: back },
    { input: sh.buf, left: left - sh.pad + 26, top: top - sh.pad + 12 },
    { input: p.buf, left, top },
    { input: front },
  ]);
}

/** A keychain hanging from a gold jewellery stand. */
async function hangingScene(name, cutName, { height = 640, cut: cutOpts = {}, W = 1200, H = 1500 } = {}) {
  const floorY = 1150, barY = 300, cx = W / 2;
  const cut = await loadCut(cutName, cutOpts);
  const p = await placed(cut, height);

  // find where the keyring's top sits, so it hangs exactly from the bar
  const { data, info } = await sharp(p.buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let ringX = p.w / 2;
  for (let y = 0; y < info.height && ringX === p.w / 2; y++) {
    const xs = [];
    for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 150) xs.push(x);
    if (xs.length) ringX = (xs[0] + xs[xs.length - 1]) / 2;
  }
  const left = Math.round(cx - ringX);
  const top = barY + 4;
  const sh = await castShadow(p.buf, { blur: 18, opacity: 0.2 });

  const stand = `
    <ellipse cx="${cx + 20}" cy="${floorY + 70}" rx="300" ry="34" fill="#49372F" opacity=".25" filter="url(#b20)"/>
    <ellipse cx="${cx}" cy="${floorY + 58}" rx="220" ry="34" fill="#9C7B45"/>
    <ellipse cx="${cx}" cy="${floorY + 46}" rx="220" ry="34" fill="url(#gold)"/>
    <ellipse cx="${cx}" cy="${floorY + 44}" rx="180" ry="24" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>
    <rect x="${cx - 260 - 7}" y="${barY - 4}" width="14" height="${floorY + 46 - barY}" rx="7" fill="url(#goldV)"/>
    <rect x="${cx - 260 - 7}" y="${barY - 10}" width="${520 + 14}" height="14" rx="7" fill="url(#gold)"/>
    <circle cx="${cx + 260}" cy="${barY - 3}" r="11" fill="url(#gold)"/>
    <path d="M${cx - 7} ${barY + 2} q7 14 14 0" stroke="url(#gold)" stroke-width="4" fill="none"/>`;
  const back = svg(W, H, `${roomBody(W, H, floorY)}${arch(cx, 820, 120, floorY, '#F0CFCB')}${windowLight(W, H, 0.6)}`, room(W, H, { floorY }));
  const standSvg = svg(W, H, stand);
  const front = svg(W, H, `${petal(cx - 300, floorY + 100, -10, 1.4)}${petal(cx + 250, floorY + 130, 35, 1.2, '#C98F91')}${petal(cx + 120, floorY + 170, 170, 1)}
    ${sparkle(230, 520, 2)}${sparkle(990, 640, 1.5)}${sparkle(940, 230, 1.1, '#C98F91')}${finish(W, H)}`);

  await save(name, W, H, [
    { input: back },
    { input: sh.buf, left: left - sh.pad + 70, top: top - sh.pad + 40 },
    { input: standSvg },
    { input: p.buf, left, top },
    { input: front },
  ]);
}

/** Flat-lay: keychains nestled in an open gift box with ribbon and tag. */
async function giftScene(name) {
  const W = 1600, H = 1200;
  const fly = await placed(await loadCut('butterfly-pink'), 600);
  const flyR = await sharp(fly.buf).rotate(10, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const fm = await sharp(flyR).metadata();
  const sf = await castShadow(flyR, { blur: 10, opacity: 0.3 });

  const defs = `
    <radialGradient id="linen" cx="45%" cy="40%" r="80%"><stop offset="0" stop-color="#FBF5EE"/><stop offset="1" stop-color="#EBDDD0"/></radialGradient>
    <linearGradient id="kraft" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E3C9A6"/><stop offset="1" stop-color="#C9A57D"/></linearGradient>
    <linearGradient id="inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B99268"/><stop offset=".12" stop-color="#D8BC97"/><stop offset="1" stop-color="#E3CBA9"/></linearGradient>
    <linearGradient id="tissue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBE7E3"/><stop offset="1" stop-color="#EEC7C4"/></linearGradient>
    <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C98F91"/><stop offset=".5" stop-color="#E6B4B5"/><stop offset="1" stop-color="#B97B7E"/></linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="vignette" cx="50%" cy="45%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#49372F" stop-opacity=".18"/></radialGradient>`;
  const bx = 330, by = 170, bw = 900, bh = 820;
  const back = svg(W, H, `
    <rect width="${W}" height="${H}" fill="url(#linen)"/>
    ${Array.from({ length: 40 }, (_, i) => `<line x1="0" y1="${i * 30}" x2="${W}" y2="${i * 30 + 6}" stroke="#D9C8B8" stroke-opacity=".18"/>`).join('')}
    <rect x="${bx + 24}" y="${by + 34}" width="${bw}" height="${bh}" rx="10" fill="#49372F" opacity=".25" filter="url(#b20)"/>
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10" fill="url(#kraft)"/>
    <rect x="${bx + 34}" y="${by + 34}" width="${bw - 68}" height="${bh - 68}" rx="6" fill="url(#inside)"/>
    <path d="M${bx + 40} ${by + 60} C${bx + 260} ${by + 10} ${bx + 420} ${by + 140} ${bx + 600} ${by + 60} S${bx + 820} ${by + 90} ${bx + bw - 40} ${by + 50} V${by + bh - 40} H${bx + 40}Z" fill="url(#tissue)"/>
    <path d="M${bx + 60} ${by + 200} C${bx + 300} ${by + 150} ${bx + 500} ${by + 260} ${bx + bw - 80} ${by + 190}" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/>
    <path d="M${bx + 80} ${by + 520} C${bx + 320} ${by + 470} ${bx + 560} ${by + 590} ${bx + bw - 60} ${by + 500}" stroke="#D9A3A4" stroke-opacity=".6" stroke-width="3" fill="none"/>
    <!-- lid leaning off to the side -->
    <g transform="translate(1270 640) rotate(18)">
      <rect x="10" y="22" width="300" height="520" rx="10" fill="#49372F" opacity=".22" filter="url(#b20)"/>
      <rect width="300" height="520" rx="10" fill="url(#kraft)"/>
      <rect x="128" width="44" height="520" fill="url(#ribbon)"/>
    </g>`, defs);
  const front = svg(W, H, `
    <!-- satin ribbon across the box corner -->
    <path d="M${bx - 120} ${by + bh - 40} C${bx + 120} ${by + bh - 160} ${bx + 220} ${by + bh + 60} ${bx + 460} ${by + bh - 20} S${bx + 700} ${by + bh + 120} ${bx + 980} ${by + bh + 40}" stroke="url(#ribbon)" stroke-width="44" fill="none" stroke-linecap="round" opacity=".95"/>
    <path d="M${bx - 120} ${by + bh - 52} C${bx + 120} ${by + bh - 172} ${bx + 220} ${by + bh + 48} ${bx + 460} ${by + bh - 32}" stroke="#fff" stroke-opacity=".45" stroke-width="5" fill="none"/>
    <!-- gift tag -->
    <g transform="translate(1040 900) rotate(-10)">
      <path d="M0 22 L28 0 H260 V140 H28 L0 118Z" transform="translate(6 10)" fill="#49372F" opacity=".2" filter="url(#b8)"/>
      <path d="M0 22 L28 0 H260 V140 H28 L0 118Z" fill="#FFFBF5"/>
      <circle cx="34" cy="70" r="9" fill="none" stroke="#C5A46D" stroke-width="3"/>
      <text x="150" y="68" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="34" fill="#A8696C">made</text>
      <text x="150" y="110" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="34" fill="#A8696C">with love</text>
    </g>
    ${petal(220, 300, 20, 1.6)}${petal(1380, 260, -40, 1.4, '#C98F91')}${petal(260, 1060, 120, 1.5, '#C98F91')}${petal(1480, 520, 70, 1.2)}${petal(800, 1110, 10, 1.3)}
    ${sparkle(170, 640, 2)}${sparkle(1440, 420, 1.6)}${sparkle(700, 120, 1.2, '#C98F91')}
    <g opacity=".35" filter="url(#b40)"><polygon points="${W * 0.1},0 ${W * 0.3},0 ${W * 0.05},${H} ${W * -0.15},${H}" fill="url(#beam)"/></g>
    <rect width="${W}" height="${H}" fill="url(#vignette)"/><rect width="${W}" height="${H}" filter="url(#grain)"/>`, defs);

  const fx = Math.round(bx + bw / 2 - fm.width / 2), fy = Math.round(by + bh / 2 - fm.height / 2 - 20);
  await save(name, W, H, [
    { input: back },
    { input: sf.buf, left: fx - sf.pad + 14, top: fy - sf.pad + 18 },
    { input: flyR, left: fx, top: fy },
    { input: front },
  ]);
}

/** Floral collection: lily card, flower pot and keychain on staggered pedestals. */
async function collectionScene(name) {
  const W = 1600, H = 1100, floorY = 800;
  const potCut = await placed(await loadCut('pot-yellow'), 470);
  const lily = await placed(await loadCut('lily-stem-blue'), 720);
  const bunny = await placed(await loadCut('butterfly-pink'), 330);
  const plA = plinth(800, 860, 230, 46, 400);
  const plB = plinth(1240, 930, 170, 34, 300, ['#FBF7F0', '#E6EADF', '#C3CCB7']);
  const lilyR = await sharp(lily.buf).rotate(-5, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const lm = await sharp(lilyR).metadata();
  const [sPot, sLily, sB] = await Promise.all([
    castShadow(potCut.buf, { blur: 22, opacity: 0.22 }),
    castShadow(lilyR, { blur: 24, opacity: 0.25 }),
    castShadow(bunny.buf, { blur: 16, opacity: 0.2 }),
  ]);
  const potL = Math.round(800 - potCut.w / 2), potT = 860 + 14 - potCut.h;
  const lilyL = 230, lilyT = floorY + 230 - lm.height;
  const bL = Math.round(1240 - bunny.w / 2), bT = 930 + 10 - bunny.h;

  const back = svg(W, H, `${roomBody(W, H, floorY)}${arch(800, 700, 40, floorY, '#F0CFCB')}${arch(800, 560, 120, floorY, '#F6DEDA', '#fff')}${windowLight(W, H, 0.62)}
    ${plA.body}${plB.body}
    <ellipse cx="800" cy="868" rx="${potCut.w * 0.4}" ry="16" fill="#49372F" opacity=".35" filter="url(#b8)"/>
    <ellipse cx="1240" cy="936" rx="${bunny.w * 0.35}" ry="10" fill="#49372F" opacity=".3" filter="url(#b8)"/>
    <ellipse cx="${lilyL + lm.width / 2 + 10}" cy="${floorY + 232}" rx="${lm.width * 0.45}" ry="16" fill="#49372F" opacity=".35" filter="url(#b8)"/>`,
    room(W, H, { floorY }) + plA.defs + plB.defs);
  const front = svg(W, H, `${petal(560, 1010, -20, 1.4)}${petal(1010, 1050, 30, 1.2, '#C98F91')}${petal(1450, 1000, 160, 1.3)}${petal(420, 1070, 80, 1.1, '#C98F91')}
    ${sparkle(1350, 240, 2)}${sparkle(240, 160, 1.5)}${sparkle(1100, 120, 1.1, '#C98F91')}${finish(W, H)}`);

  await save(name, W, H, [
    { input: back },
    { input: sLily.buf, left: lilyL - sLily.pad + 40, top: lilyT - sLily.pad + 14 },
    { input: lilyR, left: lilyL, top: lilyT },
    { input: sPot.buf, left: potL - sPot.pad + 30, top: potT - sPot.pad + 12 },
    { input: potCut.buf, left: potL, top: potT },
    { input: sB.buf, left: bL - sB.pad + 24, top: bT - sB.pad + 10 },
    { input: bunny.buf, left: bL, top: bT },
    { input: front },
  ]);
}

await mkdir(OUT, { recursive: true });
// one set per colourway: the hero cards cycle through these
for (const c of ['yellow', 'pink', 'lavender', 'white', 'blue', 'peach']) await pedestalScene(`scene-pot-${c}`, `pot-${c}`, { height: 760 });
for (const c of ['pink', 'lavender', 'sky', 'yellow', 'mint', 'red']) await hangingScene(`scene-butterfly-${c}`, `butterfly-${c}`, { height: 600 });
await giftScene('scene-keychain-gift');
await collectionScene('scene-floral-collection');
