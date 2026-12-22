/**
 * Brand illustrations for categories that don't have real photographs yet.
 * They are clearly ILLUSTRATIONS (shown with an "Illustration" label on the site),
 * not photos of real products. Replace them with real photos when available.
 *
 * Output: public/images/illustrations/<name>-{sm,lg}.webp
 * Run: npm run illustrations
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public', 'images', 'illustrations');

const HEART = 'M50 88 C20 66 4 48 4 30 C4 14 16 4 30 4 C40 4 47 10 50 18 C53 10 60 4 70 4 C84 4 96 14 96 30 C96 48 80 66 50 88Z';
const sparkle = (x, y, s, c = '#C5A46D', o = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 C1 -3 3 -1 10 0 C3 1 1 3 0 10 C-1 3 -3 1 -10 0 C-3 -1 -1 -3 0 -10Z" fill="${c}" opacity="${o}"/>`;
const bloom = (x, y, r, petal, centre, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${[0, 72, 144, 216, 288]
    .map((a) => `<ellipse rx="${r * 0.55}" ry="${r}" transform="rotate(${a}) translate(0 ${-r * 0.9})" fill="${petal}"/>`)
    .join('')}<circle r="${r * 0.45}" fill="${centre}"/></g>`;

const COMMON_DEFS = `
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="softer" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .29 0 0 0 0 .21 0 0 0 0 .18 0 0 0 .05 0"/></filter>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F1DFB2"/><stop offset=".45" stop-color="#C5A46D"/><stop offset="1" stop-color="#94733F"/></linearGradient>`;

/* ── RESIN ART ──────────────────────────────────────────────────────── */
const resin = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">
<defs>${COMMON_DEFS}
  <radialGradient id="bg" cx="50%" cy="38%" r="80%"><stop offset="0" stop-color="#FFFBF5"/><stop offset=".6" stop-color="#F6EBE0"/><stop offset="1" stop-color="#EBD7CC"/></radialGradient>
  <linearGradient id="arch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8DCD8"/><stop offset="1" stop-color="#FBEFE6"/></linearGradient>
  <linearGradient id="resinHeart" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FCE9E6" stop-opacity=".95"/><stop offset=".5" stop-color="#EDB9B8" stop-opacity=".82"/><stop offset="1" stop-color="#C98F91" stop-opacity=".9"/>
  </linearGradient>
  <radialGradient id="coaster" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#F4F6EF"/><stop offset=".55" stop-color="#CFD9C4"/><stop offset="1" stop-color="#A6B39B"/></radialGradient>
  <linearGradient id="plate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6F0" stop-opacity=".95"/><stop offset="1" stop-color="#EBCBC8" stop-opacity=".9"/></linearGradient>
  <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<rect width="1600" height="1200" fill="url(#bg)"/>
<path d="M470 1080 V560 A330 330 0 0 1 1130 560 V1080 Z" fill="url(#arch)"/>
<path d="M470 1080 V560 A330 330 0 0 1 1130 560 V1080" fill="none" stroke="#C5A46D" stroke-width="2" opacity=".55"/>
<rect y="1000" width="1600" height="200" fill="#EAD9CB" opacity=".55"/>

<!-- coaster (back right) -->
<ellipse cx="1150" cy="1010" rx="250" ry="40" fill="#49372F" opacity=".22" filter="url(#soft)"/>
<g transform="translate(1150 905)">
  <ellipse cy="26" rx="230" ry="88" fill="#8E9E83"/>
  <ellipse rx="230" ry="88" fill="url(#coaster)"/>
  <path d="M-170 -10 C-90 -60 -10 30 70 -20 S190 -30 200 10" fill="none" stroke="#fff" stroke-width="10" opacity=".55" stroke-linecap="round"/>
  <path d="M-150 30 C-60 0 10 60 120 30" fill="none" stroke="#fff" stroke-width="5" opacity=".4" stroke-linecap="round"/>
  ${Array.from({ length: 26 }, (_, i) => `<circle cx="${Math.cos(i * 2.39) * (40 + (i * 7) % 150)}" cy="${Math.sin(i * 2.39) * (14 + (i * 3) % 55)}" r="${2 + (i % 3)}" fill="url(#gold)"/>`).join('')}
  <ellipse rx="230" ry="88" fill="none" stroke="url(#gold)" stroke-width="7"/>
  <ellipse cx="-60" cy="-40" rx="110" ry="22" fill="url(#gloss)" opacity=".55"/>
</g>

<!-- heart keychain (hero piece) -->
<ellipse cx="790" cy="1040" rx="200" ry="30" fill="#49372F" opacity=".22" filter="url(#soft)"/>
<g transform="translate(578 380) scale(4.25)">
  <!-- chain + ring -->
  <circle cx="50" cy="-34" r="13" fill="none" stroke="url(#gold)" stroke-width="3.2"/>
  <ellipse cx="50" cy="-14" rx="3.4" ry="6" fill="none" stroke="url(#gold)" stroke-width="2.2"/>
  <ellipse cx="50" cy="-3" rx="2.4" ry="4.4" fill="none" stroke="url(#gold)" stroke-width="2"/>
  <!-- resin body -->
  <path d="${HEART}" transform="translate(1.5 2.5)" fill="#A8696C" opacity=".35"/>
  <path d="${HEART}" fill="url(#resinHeart)"/>
  <!-- pressed flowers inside -->
  <g opacity=".95">
    ${bloom(34, 34, 7, '#FFF7F2', '#C5A46D', 10)}
    ${bloom(62, 46, 8.5, '#F6D2CF', '#C5A46D', 40)}
    ${bloom(46, 62, 5.5, '#FFF7F2', '#E3C27F', 20)}
    <path d="M28 52 C34 48 38 50 40 56 M66 26 C70 30 70 34 66 38" stroke="#8FA182" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="25" cy="50" rx="2.6" ry="5" transform="rotate(-40 25 50)" fill="#A6B39B"/>
    <ellipse cx="72" cy="30" rx="2.4" ry="4.6" transform="rotate(30 72 30)" fill="#A6B39B"/>
    ${Array.from({ length: 14 }, (_, i) => `<rect x="${20 + ((i * 37) % 60)}" y="${16 + ((i * 23) % 52)}" width="${1.2 + (i % 3) * 0.6}" height="${1 + (i % 2)}" transform="rotate(${i * 25} ${20 + ((i * 37) % 60)} ${16 + ((i * 23) % 52)})" fill="url(#gold)"/>`).join('')}
  </g>
  <!-- glass highlights -->
  <path d="M14 26 C14 14 24 8 33 9" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".9"/>
  <path d="M80 56 C76 64 70 70 63 76" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>
  <path d="${HEART}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>
</g>

<!-- nameplate (front left) -->
<ellipse cx="400" cy="1050" rx="210" ry="26" fill="#49372F" opacity=".2" filter="url(#soft)"/>
<g transform="translate(220 860) rotate(-5)">
  <rect y="14" width="360" height="150" rx="34" fill="#C98F91" opacity=".55"/>
  <rect width="360" height="150" rx="34" fill="url(#plate)"/>
  <rect x="12" y="12" width="336" height="126" rx="26" fill="none" stroke="url(#gold)" stroke-width="3"/>
  ${bloom(64, 75, 14, '#FFFFFF', '#C5A46D', 15)}
  <path d="M104 92 C140 50 170 110 205 70 S260 60 300 80" fill="none" stroke="url(#gold)" stroke-width="5" stroke-linecap="round"/>
  <rect x="30" y="18" width="200" height="20" rx="10" fill="#fff" opacity=".5"/>
</g>

${sparkle(1010, 300, 2.4)}${sparkle(1300, 520, 1.6)}${sparkle(300, 420, 1.9)}${sparkle(470, 700, 1.1, '#C98F91')}${sparkle(1220, 720, 1.2, '#C98F91')}
<rect width="1600" height="1200" filter="url(#grain)"/>
</svg>`;

/* ── MOULD ART ──────────────────────────────────────────────────────── */
const petalsRing = (r, n, len, rot, light, dark) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 360 + rot;
    return `<g transform="rotate(${a})"><path d="M0 ${-r} C${len * 0.7} ${-r - len * 0.6} ${len * 0.7} ${-r - len * 1.25} 0 ${-r - len * 1.35} C${-len * 0.7} ${-r - len * 1.25} ${-len * 0.7} ${-r - len * 0.6} 0 ${-r}Z" fill="${light}" stroke="${dark}" stroke-width="3"/></g>`;
  }).join('');

const mould = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">
<defs>${COMMON_DEFS}
  <radialGradient id="bg" cx="50%" cy="36%" r="80%"><stop offset="0" stop-color="#FCFBF6"/><stop offset=".6" stop-color="#EEF0E6"/><stop offset="1" stop-color="#DCE2D2"/></radialGradient>
  <radialGradient id="plaster" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFFFC"/><stop offset=".6" stop-color="#F3ECE1"/><stop offset="1" stop-color="#DCCFBC"/></radialGradient>
  <radialGradient id="plaster2" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFDF9"/><stop offset="1" stop-color="#E7DCCC"/></radialGradient>
  <linearGradient id="blushPaint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6DCD8"/><stop offset="1" stop-color="#D9A3A4"/></linearGradient>
  <radialGradient id="dish" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#FFF8F4"/><stop offset="1" stop-color="#F0D3CF"/></radialGradient>
</defs>
<rect width="1600" height="1200" fill="url(#bg)"/>
<rect y="1000" width="1600" height="200" fill="#D5DCCB" opacity=".5"/>
<path d="M0 1000 H1600" stroke="#C5A46D" stroke-width="1.5" opacity=".35"/>

<!-- rose medallion (hero piece) -->
<ellipse cx="760" cy="1010" rx="300" ry="36" fill="#49372F" opacity=".22" filter="url(#soft)"/>
<g transform="translate(760 560)">
  <circle r="330" cx="10" cy="22" fill="#B9AA93" opacity=".55" filter="url(#softer)"/>
  <circle r="330" fill="url(#plaster)"/>
  <circle r="300" fill="none" stroke="#E2D6C4" stroke-width="20"/>
  <circle r="300" fill="none" stroke="#fff" stroke-width="3" opacity=".9" transform="translate(-3 -3)"/>
  ${Array.from({ length: 36 }, (_, i) => `<circle cx="${Math.cos((i / 36) * Math.PI * 2) * 300}" cy="${Math.sin((i / 36) * Math.PI * 2) * 300}" r="7" fill="url(#plaster2)" stroke="#D6C8B3" stroke-width="2"/>`).join('')}
  <!-- leaves -->
  <g fill="#B7C4A8" stroke="#8FA182" stroke-width="3">
    <path d="M-40 120 C-150 110 -220 170 -230 210 C-170 225 -90 200 -40 140Z"/>
    <path d="M40 120 C150 110 220 170 230 210 C170 225 90 200 40 140Z"/>
    <path d="M-20 150 C-70 210 -60 250 -30 280 C0 250 10 200 -20 150Z"/>
  </g>
  <g stroke="#8FA182" stroke-width="2.5" fill="none" opacity=".8"><path d="M-60 140 L-200 205"/><path d="M60 140 L200 205"/></g>
  <!-- rose relief -->
  <g transform="translate(0 -20)">
    ${petalsRing(70, 7, 90, 0, '#F8E3DF', '#D9AFAD')}
    ${petalsRing(48, 6, 60, 25, '#F3D2CE', '#D19D9E')}
    ${petalsRing(28, 5, 38, 10, '#EDC2C0', '#C98F91')}
    <path d="M-22 6 C-26 -20 6 -34 22 -14 C30 0 18 18 0 16 C-12 14 -14 2 -6 -4 C2 -8 8 -2 4 4" fill="#E6B5B4" stroke="#B87A7D" stroke-width="3.5" stroke-linecap="round"/>
  </g>
  <ellipse cx="-120" cy="-190" rx="120" ry="34" transform="rotate(-30 -120 -190)" fill="#fff" opacity=".45"/>
</g>

<!-- heart trinket dish (front right) -->
<ellipse cx="1260" cy="1030" rx="190" ry="26" fill="#49372F" opacity=".2" filter="url(#soft)"/>
<g transform="translate(1110 830) scale(3.1 1.7)">
  <path d="${HEART}" transform="translate(0 6)" fill="#C98F91"/>
  <path d="${HEART}" fill="url(#blushPaint)"/>
  <path d="${HEART}" transform="translate(13 12) scale(.74)" fill="url(#dish)"/>
  <path d="${HEART}" fill="none" stroke="url(#gold)" stroke-width="2"/>
</g>

<!-- little star plaque (front left) -->
<ellipse cx="330" cy="1030" rx="150" ry="22" fill="#49372F" opacity=".2" filter="url(#soft)"/>
<g transform="translate(330 900) rotate(-8)">
  <path d="M0 -120 L34 -40 120 -36 54 18 76 104 0 58 -76 104 -54 18 -120 -36 -34 -40Z" transform="translate(6 12)" fill="#B9AA93" opacity=".6"/>
  <path d="M0 -120 L34 -40 120 -36 54 18 76 104 0 58 -76 104 -54 18 -120 -36 -34 -40Z" fill="url(#plaster)" stroke="#D6C8B3" stroke-width="4" stroke-linejoin="round"/>
  <path d="M0 -80 L20 -28 76 -26 32 10 46 66 0 36 -46 66 -32 10 -76 -26 -20 -28Z" fill="none" stroke="#C5A46D" stroke-width="4" stroke-linejoin="round"/>
</g>

${sparkle(1180, 260, 2.3)}${sparkle(1360, 560, 1.5)}${sparkle(260, 330, 1.9)}${sparkle(520, 180, 1.1, '#C98F91')}${sparkle(1100, 680, 1.1, '#C98F91')}
<rect width="1600" height="1200" filter="url(#grain)"/>
</svg>`;

await mkdir(OUT, { recursive: true });
for (const [name, svg] of Object.entries({ 'resin-art': resin, 'mould-art': mould })) {
  const png = await sharp(Buffer.from(svg), { density: 96 }).png().toBuffer();
  await sharp(png).resize(1400).webp({ quality: 88 }).toFile(path.join(OUT, `${name}-lg.webp`));
  await sharp(png).resize(640).webp({ quality: 86 }).toFile(path.join(OUT, `${name}-sm.webp`));
  console.log(`✓ ${name}`);
}
