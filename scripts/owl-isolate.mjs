/**
 * Owl keychain: the photo shows the owl resting in an open palm, so the generic
 * background remover keeps the hand. This isolates the handmade owl by colour
 * (sky-blue and pink pile, yellow feet, black bead eyes) and fills the holes,
 * so no skin remains.
 *
 * The plain metal keyring and chain cross the fingers in the photo and cannot
 * be lifted cleanly, so that standard hardware is redrawn as a clean silver
 * ring and chain. The handmade owl itself is not altered.
 */
import sharp from 'sharp';

const CENTRE = [505, 880]; // owl body in the original photo (1200×1600)
const RADII = [215, 185];

export async function isolateOwl(orig) {
  const { data: d, info } = await sharp(orig).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H;
  const sx = W / 1200, sy = H / 1600;

  let m = new Uint8Array(N);
  for (let p = 0; p < N; p++) {
    const x = p % W, y = (p / W) | 0;
    if (((x / sx - CENTRE[0]) / RADII[0]) ** 2 + ((y / sy - CENTRE[1]) / RADII[1]) ** 2 > 1) continue;
    const r = d[p * 3], g = d[p * 3 + 1], b = d[p * 3 + 2];
    const v = Math.max(r, g, b) / 255;
    const blue = b > r + 8 && b > g - 10 && v > 0.35;
    const pink = b - g > 26 && r > g + 30 && v > 0.42;
    const yellow = y / sy > 930 && r > 90 && g > 90 && b < r - 35 && Math.abs(r - g) < 45;
    if (blue || pink || yellow) m[p] = 1;
  }

  const dilate = (a, rad) => {
    const o = new Uint8Array(N);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (!a[y * W + x]) continue;
        for (let dy = -rad; dy <= rad; dy++)
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy > rad * rad) continue;
            const X = x + dx, Y = y + dy;
            if (X >= 0 && Y >= 0 && X < W && Y < H) o[Y * W + X] = 1;
          }
      }
    return o;
  };
  const erode = (a, rad) => dilate(a.map((v) => 1 - v), rad).map((v) => 1 - v);

  /** keep pieces of a reasonable size (body, wings, feet), drop specks */
  const keepPieces = (a, min) => {
    const lab = new Int32Array(N).fill(-1);
    const sizes = [];
    const st = [];
    for (let s0 = 0; s0 < N; s0++) {
      if (!a[s0] || lab[s0] >= 0) continue;
      const id = sizes.length;
      let n = 0;
      st.push(s0);
      lab[s0] = id;
      while (st.length) {
        const p = st.pop();
        n++;
        const x = p % W;
        for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W])
          if (q >= 0 && q < N && a[q] && lab[q] < 0) {
            lab[q] = id;
            st.push(q);
          }
      }
      sizes.push(n);
    }
    return a.map((_, p) => (lab[p] >= 0 && sizes[lab[p]] >= min ? 1 : 0));
  };
  const fillHoles = (a) => {
    const out = new Uint8Array(N);
    const st = [];
    for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x);
    for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1);
    while (st.length) {
      const p = st.pop();
      if (out[p] || a[p]) continue;
      out[p] = 1;
      const x = p % W;
      if (x > 0) st.push(p - 1);
      if (x < W - 1) st.push(p + 1);
      if (p >= W) st.push(p - W);
      if (p < N - W) st.push(p + W);
    }
    return a.map((v, p) => (v || !out[p] ? 1 : 0));
  };

  const owlish = (p, relax = 0) => {
    const r = d[p * 3], g = d[p * 3 + 1], b = d[p * 3 + 2];
    const v = Math.max(r, g, b) / 255;
    const sat = v ? 1 - Math.min(r, g, b) / Math.max(r, g, b) : 0;
    return sat > 0.2 && ((b > r + 8 - relax && b > 150) || (b - g > 22 - relax && r > g + 26 - relax && v > 0.45));
  };

  m = keepPieces(m, Math.round(1500 * sx * sy));
  // bridge the shaded underside between the body and the feet (short vertical gaps only)
  for (let x = 0; x < W; x++) {
    let last = -1;
    for (let y = Math.round(900 * sy); y < Math.round(1060 * sy); y++) {
      if (!m[y * W + x]) continue;
      if (last >= 0 && y - last > 1 && y - last < 48 * sy) for (let k = last + 1; k < y; k++) m[k * W + x] = 1;
      last = y;
    }
  }
  m = erode(dilate(m, 5), 5);
  m = fillHoles(m);
  // anything filled in near the outline must still look like owl, not like the palm behind it
  const inner = erode(m, Math.round(26 * sx));
  for (let p = 0; p < N; p++) if (m[p] && !inner[p] && !owlish(p, 6) && ((p / W) | 0) < 930 * sy) m[p] = 0;
  // pale, colourless palm highlights peeking out near the feet
  for (let p = 0; p < N; p++) {
    if (!m[p] || inner[p]) continue;
    const r = d[p * 3], g = d[p * 3 + 1], b = d[p * 3 + 2];
    const mx = Math.max(r, g, b);
    if (mx > 120 && 1 - Math.min(r, g, b) / mx < 0.16) m[p] = 0;
  }
  m = keepPieces(m, Math.round(1500 * sx * sy));
  m = fillHoles(erode(dilate(m, 2), 2));
  m = erode(m, 2);

  // where the chain meets the top of the head
  let ax = CENTRE[0] * sx, ay = H;
  for (let y = 0; y < H && ay === H; y++)
    for (let x = Math.round(440 * sx); x < Math.round(540 * sx); x++)
      if (m[y * W + x]) {
        ax = x;
        ay = y;
        break;
      }

  const alpha = Buffer.alloc(N);
  for (let p = 0; p < N; p++) alpha[p] = m[p] ? 255 : 0;
  const soft = await sharp(alpha, { raw: { width: W, height: H, channels: 1 } }).blur(1.1).extractChannel(0).raw().toBuffer();
  const rgba = Buffer.alloc(N * 4);
  for (let p = 0; p < N; p++) {
    rgba[p * 4] = d[p * 3];
    rgba[p * 4 + 1] = d[p * 3 + 1];
    rgba[p * 4 + 2] = d[p * 3 + 2];
    rgba[p * 4 + 3] = soft[p];
  }

  return sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
    .composite([{ input: hardware(W, H, ax, ay + 14 * sy, sx) }])
    .png()
    .toBuffer();
}

/** Clean silver jump ring, chain and split ring hanging straight up from (ax, ay). */
function hardware(W, H, ax, ay, k) {
  const linkH = 30 * k, linkW = 17 * k, wire = 5 * k;
  const links = 7;
  let body = '';
  let y = ay;
  // jump ring tucked into the head
  body += `<ellipse cx="${ax}" cy="${y - 6 * k}" rx="${11 * k}" ry="${13 * k}" fill="none" stroke="url(#steel)" stroke-width="${wire}"/>`;
  y -= 20 * k;
  for (let i = 0; i < links; i++) {
    const cy = y - linkH / 2;
    body +=
      i % 2
        ? `<rect x="${ax - wire * 0.7}" y="${cy - linkH / 2}" width="${wire * 1.4}" height="${linkH}" rx="${wire * 0.7}" fill="url(#steelV)"/>`
        : `<ellipse cx="${ax}" cy="${cy}" rx="${linkW / 2}" ry="${linkH / 2}" fill="none" stroke="url(#steel)" stroke-width="${wire}"/>`;
    y -= linkH * 0.78;
  }
  // split ring
  const R = 62 * k;
  const cy = y - R + 6 * k;
  body += `<circle cx="${ax}" cy="${cy}" r="${R}" fill="none" stroke="url(#steel)" stroke-width="${wire * 1.25}"/>
    <circle cx="${ax}" cy="${cy}" r="${R - wire * 1.1}" fill="none" stroke="#7d848c" stroke-opacity=".55" stroke-width="${wire * 0.5}"/>
    <path d="M${ax - R * 0.72} ${cy - R * 0.7} A${R} ${R} 0 0 1 ${ax + R * 0.2} ${cy - R * 0.98}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="${wire * 0.45}" stroke-linecap="round"/>`;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6e9ec"/><stop offset=".35" stop-color="#949ca5"/><stop offset=".55" stop-color="#e9ecef"/><stop offset="1" stop-color="#646c75"/></linearGradient>
      <linearGradient id="steelV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6f7780"/><stop offset=".45" stop-color="#eef1f3"/><stop offset="1" stop-color="#646c75"/></linearGradient>
    </defs>${body}</svg>`);
}
