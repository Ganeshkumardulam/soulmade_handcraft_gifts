import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';

/**
 * Playful tap reactions for the hero crafts:
 *   lily       – lily petals (in the lily's current colour, see LILY_TINTS) burst out and drift down
 *   flowers    – little two-tone blooms (the pot's colourway, see POT_TINTS) spring out like a fountain
 *   butterflies – butterflies in the keychain's colourway (BUTTERFLY_TINTS) flutter out and fly away
 *   bunnies    – little bunny blossoms in the bunny pot's colourway (BUNNY_TINTS) hop away
 *
 * Particles live in a fixed, click-through layer so they can travel past the card.
 * Only transforms and opacity are animated (cheap on phones).
 */

const rand = (a, b) => a + Math.random() * (b - a);
const POMPOM = [
  ['#9BD8F5', '#4FA9DA'],
  ['#F7A8CB', '#D9649B'],
  ['#C6B1F0', '#8F70D6'],
  ['#9FE0C8', '#43AE8C'],
  ['#FBE07A', '#E0B42A'],
  ['#C9997A', '#8A5A3C'],
  ['#FFFFFF', '#E9E1D6'],
];
/** Petal gradients per lily colourway: [light start, light end], [deep start, deep end], ring. */
export const LILY_TINTS = {
  blue: { light: ['#6E7BFF', '#2D36B8'], deep: ['#3B47E0', '#1B1F8A'], ring: '#3B47E0' },
  red: { light: ['#F0505A', '#B0101E'], deep: ['#D41A28', '#7E0A14'], ring: '#D41A28' },
  pink: { light: ['#F9B3CF', '#E07AA4'], deep: ['#EE8DB4', '#C4527F'], ring: '#E57FA8' },
  white: { light: ['#FFFFFF', '#E6DFD1'], deep: ['#F8F4EC', '#D3C8B4'], ring: '#CFC3AC' },
  yellow: { light: ['#FFD95A', '#E8A90E'], deep: ['#F5BE1E', '#C98A06'], ring: '#E8B020' },
  orange: { light: ['#FFAD7A', '#E5672E'], deep: ['#F3874A', '#C4521C'], ring: '#EB7A3C' },
};
/** Flower pot colourways: light and deep flowers as [petal, edge]. */
export const POT_TINTS = {
  yellow: { light: ['#F7C531', '#E0A912'], deep: ['#8E1F32', '#6A1424'], ring: '#C5A46D' },
  pink: { light: ['#F6B8CF', '#DE8DAE'], deep: ['#B0245E', '#861A47'], ring: '#D9649B' },
  lavender: { light: ['#CDBEF2', '#AE9BE0'], deep: ['#6A3FC0', '#4F2C96'], ring: '#8F70D6' },
  white: { light: ['#FFFDF7', '#D8CFBE'], deep: ['#D11F2D', '#9E1520'], ring: '#D11F2D' },
  blue: { light: ['#B5DAF5', '#86BCE6'], deep: ['#2147A8', '#17357F'], ring: '#4F7FCF' },
  peach: { light: ['#FBD6BD', '#E9AF8A'], deep: ['#E0643A', '#B84A26'], ring: '#E0643A' },
};
/** Butterfly keychain colourways: outer and inner wing colours. */
export const BUTTERFLY_TINTS = {
  pink: { outer: '#F07BB6', inner: '#2730A6', ring: '#F07BB6' },
  lavender: { outer: '#C9B3F2', inner: '#6B35B8', ring: '#8F70D6' },
  sky: { outer: '#A9D4F5', inner: '#1F3F9E', ring: '#4F7FCF' },
  yellow: { outer: '#F6D33C', inner: '#EE7A22', ring: '#EE7A22' },
  mint: { outer: '#9FE3C9', inner: '#127A4A', ring: '#2E9C6B' },
  red: { outer: '#F5EEDF', inner: '#CC1C2A', ring: '#CC1C2A' },
};
/** "Hello" bunny pot colourways: blossom body, inner ear, and a deeper edge so pale bunnies read on ivory. */
export const BUNNY_TINTS = {
  blue: { body: '#2337D6', ear: '#F3A3C0', edge: '#16228F', ring: '#2337D6' },
  pink: { body: '#EE93B8', ear: '#F5ECD6', edge: '#C4618B', ring: '#E57FA8' },
  lavender: { body: '#9B7FE0', ear: '#F3B2C4', edge: '#6A4DB8', ring: '#8F70D6' },
  brown: { body: '#9A6B4A', ear: '#F4C2AE', edge: '#6B4630', ring: '#9A6B4A' },
  red: { body: '#D42030', ear: '#F6C2CC', edge: '#8E1420', ring: '#D42030' },
  mint: { body: '#3FAE8A', ear: '#F3A7BC', edge: '#23775C', ring: '#2E9C6B' },
};
let uid = 0;

export function useBursts(max = 5) {
  const [bursts, setBursts] = useState([]);
  const fire = useCallback(
    (kind, x, y, gentle = false, tint = null) => {
      const small = window.innerWidth < 700;
      let particles = make(kind, small);
      // ambient (auto-played) bursts are lighter than a real tap
      if (gentle) particles = particles.slice(0, Math.max(3, Math.round(particles.length * 0.6)));
      setBursts((list) => [...list.slice(-(max - 1)), { id: ++uid, kind, x, y, small, particles, tint }]);
    },
    [max],
  );
  const done = useCallback((id) => setBursts((list) => list.filter((b) => b.id !== id)), []);
  return { bursts, fire, done };
}

function make(kind, small) {
  if (kind === 'lily') {
    const n = small ? 24 : 34;
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + rand(-0.25, 0.25);
      const d = rand(small ? 80 : 110, small ? 170 : 240);
      const dx = Math.cos(a) * d;
      const dy = Math.sin(a) * d * 0.8 - 40;
      return {
        size: rand(26, 40),
        shade: Math.random() < 0.3 ? 'light' : 'deep',
        x: [0, dx * 0.75, dx * 1.05],
        y: [0, dy, dy + rand(120, 220)],
        rotate: [rand(0, 360), rand(-200, 200) + (a * 180) / Math.PI],
        dur: rand(1.5, 2.1),
        delay: rand(0, 0.08),
      };
    });
  }
  if (kind === 'flowers') {
    const n = small ? 28 : 40;
    return Array.from({ length: n }, () => {
      const dx = rand(-1, 1) * (small ? 150 : 230);
      const peak = -rand(small ? 140 : 180, small ? 250 : 330);
      return {
        size: rand(18, 30),
        deep: Math.random() < 0.45,
        x: [0, dx * 0.55, dx],
        y: [0, peak, peak + rand(260, 420)],
        rotate: [0, rand(-1, 1) * 420],
        dur: rand(1.4, 2),
        delay: rand(0, 0.18),
      };
    });
  }
  if (kind === 'pompoms') {
    // fluffy pipe-cleaner pom-poms in the owl colourways
    const n = small ? 22 : 32;
    return Array.from({ length: n }, () => {
      const dx = rand(-1, 0.55) * (small ? 170 : 250); // the owl tag sits at the right edge: lean left
      const peak = -rand(small ? 110 : 150, small ? 220 : 300);
      return {
        size: rand(14, 28),
        colour: POMPOM[Math.floor(Math.random() * POMPOM.length)],
        x: [0, dx * 0.55, dx],
        y: [0, peak, peak + rand(280, 440)],
        rotate: [0, rand(-1, 1) * 200],
        dur: rand(1.5, 2.1),
        delay: rand(0, 0.16),
      };
    });
  }
  if (kind === 'bunnies') {
    // three hops each, mostly to the right (the bunny card sits at the top-left)
    const n = small ? 14 : 20;
    return Array.from({ length: n }, () => {
      const dx = rand(-0.45, 1) * (small ? 190 : 280);
      const xs = [0];
      const ys = [0];
      let ground = 0;
      for (let h = 1; h <= 3; h++) {
        const height = rand(small ? 50 : 70, small ? 110 : 150) / h;
        xs.push(dx * (h - 0.5) / 3, (dx * h) / 3);
        ys.push(ground - height, (ground += rand(small ? 30 : 40, small ? 70 : 100)));
      }
      return {
        size: rand(small ? 24 : 28, small ? 36 : 44),
        x: xs,
        y: ys,
        tilt: (dx > 0 ? 1 : -1) * rand(6, 16),
        dur: rand(1.6, 2.2),
        delay: rand(0, 0.22),
      };
    });
  }
  // butterflies
  const n = small ? 9 : 12;
  const W = window.innerWidth, H = window.innerHeight;
  return Array.from({ length: n }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const endX = side * rand(0.25, 0.6) * W;
    const endY = -rand(0.65, 1) * H;
    const sway = rand(40, 90);
    const xs = [0, endX * 0.15 + side * sway, endX * 0.4 - side * sway * 0.6, endX * 0.7 + side * sway * 0.5, endX];
    const ys = [0, endY * 0.12 - 20, endY * 0.38, endY * 0.68, endY];
    return {
      size: rand(small ? 42 : 46, small ? 58 : 66),
      x: xs,
      y: ys,
      rotate: [0, side * 18, -side * 12, side * 14, side * 6],
      dur: rand(2.6, 3.6),
      delay: i * (small ? 0.07 : 0.06),
      flap: rand(0.24, 0.32),
    };
  });
}

/* ── particle art ───────────────────────────────────────────────────── */

const LilyPetal = ({ colours: [from, to] }) => {
  const id = `lp-${from.slice(1)}-${to.slice(1)}`;
  return (
    <svg viewBox="0 0 55 100" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      {/* a soft edge in the petal's own deep shade keeps pale petals visible on the ivory page */}
      <path d="M27 2 C48 24 54 60 27 98 C0 60 6 24 27 2Z" fill={`url(#${id})`} stroke={to} strokeWidth="1.5" />
      <path d="M27 10 C30 40 30 70 27 92" stroke="#fff" strokeOpacity=".5" strokeWidth="2.5" fill="none" />
      <path d="M27 14 C38 32 42 52 36 70" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" fill="none" />
    </svg>
  );
};

const LittleFlower = ({ deep, tint }) => {
  const [petal, edge] = deep ? tint.deep : tint.light;
  const centre = deep ? tint.light[0] : tint.deep[0];
  return (
    <svg viewBox="-20 -20 40 40" width="100%" height="100%" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="0" cy="-9" rx="6.5" ry="9.5" transform={`rotate(${r})`} fill={petal} stroke={edge} strokeWidth="1" />
      ))}
      <circle r="5.2" fill={centre} />
      <circle r="1.8" cx="-1.5" cy="-1.5" fill="#fff" opacity=".5" />
    </svg>
  );
};

/** Like the handmade butterfly keychain: an outer wing loop around a deeper inner one, pearl body. */
function Butterfly({ flap, tint: { outer, inner } }) {
  const wing = (dir) => (
    <motion.svg
      viewBox="0 0 50 60"
      className={`bf-wing bf-${dir}`}
      animate={{ scaleX: [1, 0.45, 1] }}
      transition={{ duration: flap, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      <g transform={dir === 'l' ? '' : 'translate(50 0) scale(-1 1)'}>
        <path d="M50 28 C40 4 14 -2 6 10 C0 20 10 30 50 30Z" fill={outer} stroke={inner} strokeOpacity=".35" />
        <path d="M50 30 C26 30 6 40 12 52 C18 62 40 54 50 32Z" fill={outer} stroke={inner} strokeOpacity=".35" />
        <path d="M47 28 C38 11 19 7 13 14 C9 20 17 27 47 29Z" fill={inner} />
        <path d="M47 31 C29 33 15 40 18 48 C22 55 38 49 47 33Z" fill={inner} />
      </g>
    </motion.svg>
  );
  return (
    <div className="bf">
      {wing('l')}
      {wing('r')}
      <span className="bf-body" />
      <svg className="bf-antennae" viewBox="0 0 30 20" aria-hidden="true">
        <path d="M15 20 C13 10 8 6 4 5" stroke={inner} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M15 20 C17 10 22 6 26 5" stroke={inner} strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="4" cy="5" r="2.4" fill={outer} stroke={inner} strokeWidth=".8" />
        <circle cx="26" cy="5" r="2.4" fill={outer} stroke={inner} strokeWidth=".8" />
      </svg>
    </div>
  );
}

/** A bunny blossom head like the ones on the "hello" pot: round head, tall ears, pearl bead eyes. */
const Bunny = ({ tint: { body, ear, edge } }) => (
  <svg viewBox="0 0 40 48" width="100%" height="100%" aria-hidden="true">
    <g stroke={edge} strokeWidth="1.2">
      <ellipse cx="13" cy="15" rx="5.6" ry="12" transform="rotate(-14 13 15)" fill={body} />
      <ellipse cx="27" cy="15" rx="5.6" ry="12" transform="rotate(14 27 15)" fill={body} />
    </g>
    <ellipse cx="13" cy="16" rx="2.6" ry="8" transform="rotate(-14 13 16)" fill={ear} />
    <ellipse cx="27" cy="16" rx="2.6" ry="8" transform="rotate(14 27 16)" fill={ear} />
    <circle cx="20" cy="33" r="13" fill={body} stroke={edge} strokeWidth="1.2" />
    <circle cx="15" cy="31" r="1.9" fill="#fff" />
    <circle cx="25" cy="31" r="1.9" fill="#fff" />
    <ellipse cx="20" cy="36" rx="1.8" ry="1.3" fill={ear} />
    <circle cx="15" cy="27" r="4" fill="#fff" opacity=".18" />
  </svg>
);

/* ── layer ──────────────────────────────────────────────────────────── */

function Burst({ burst, onDone }) {
  const { kind, x, y, particles } = burst;
  const tint = burst.tint ?? { lily: LILY_TINTS.blue, flowers: POT_TINTS.yellow, butterflies: BUTTERFLY_TINTS.pink, bunnies: BUNNY_TINTS.blue }[kind];
  useEffect(() => {
    const longest = Math.max(...particles.map((p) => p.dur + p.delay));
    const t = setTimeout(() => onDone(burst.id), (longest + 0.2) * 1000);
    return () => clearTimeout(t);
  }, [burst.id, particles, onDone]);

  const ring = tint?.ring ?? '#B79CE8';
  return (
    <div className="burst" style={{ left: x, top: y }}>
      <motion.span
        className="burst-ring"
        style={{ borderColor: ring }}
        initial={{ scale: 0.2, opacity: 0.8 }}
        animate={{ scale: 2.6, opacity: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      />
      {particles.map((p, i) => {
        if (kind === 'butterflies')
          return (
            <motion.div
              key={i}
              className="particle"
              style={{ width: p.size, height: p.size * 0.9, marginLeft: -p.size / 2, marginTop: -p.size * 0.45 }}
              initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
              animate={{ x: p.x, y: p.y, rotate: p.rotate, scale: [0.3, 1, 1, 1, 0.85], opacity: [0, 1, 1, 1, 0] }}
              transition={{ duration: p.dur, delay: p.delay, ease: 'easeInOut', times: [0, 0.18, 0.45, 0.75, 1] }}
            >
              <Butterfly flap={p.flap} tint={tint} />
            </motion.div>
          );
        if (kind === 'bunnies')
          return (
            <motion.div
              key={i}
              className="particle"
              style={{ width: p.size * 0.83, height: p.size, marginLeft: -p.size * 0.415, marginTop: -p.size / 2 }}
              initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
              animate={{
                x: p.x,
                y: p.y,
                rotate: [0, p.tilt, 0, p.tilt, 0, p.tilt, 0],
                scale: [0.3, 1, 1, 1, 1, 1, 0.8],
                opacity: [0, 1, 1, 1, 1, 1, 0],
              }}
              transition={{
                duration: p.dur,
                delay: p.delay,
                ease: 'linear',
                // up quickly, down with gravity, three times
                y: { duration: p.dur, delay: p.delay, ease: ['easeOut', 'easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn'] },
              }}
            >
              <Bunny tint={tint} />
            </motion.div>
          );
        const isLily = kind === 'lily';
        return (
          <motion.div
            key={i}
            className="particle"
            style={{
              width: isLily ? p.size * 0.55 : p.size,
              height: p.size,
              marginLeft: isLily ? -p.size * 0.275 : -p.size / 2,
              marginTop: -p.size / 2,
            }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: p.rotate[0] }}
            animate={{ x: p.x, y: p.y, rotate: p.rotate[1], scale: [0, 1.15, 0.9], opacity: [1, 1, 0] }}
            transition={{
              duration: p.dur,
              delay: p.delay,
              times: [0, 0.4, 1],
              // rise fast, then fall with gravity
              y: { duration: p.dur, delay: p.delay, times: [0, 0.4, 1], ease: ['easeOut', 'easeIn'] },
              rotate: { duration: p.dur, delay: p.delay, ease: 'linear' },
            }}
          >
            {isLily ? (
              <LilyPetal colours={tint[p.shade]} />
            ) : kind === 'pompoms' ? (
              <span className="pompom" style={{ '--c1': p.colour[0], '--c2': p.colour[1] }} />
            ) : (
              <LittleFlower deep={p.deep} tint={tint} />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

export function BurstLayer({ bursts, onDone }) {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="burst-layer" aria-hidden="true">
      {bursts.map((b) => (
        <Burst key={b.id} burst={b} onDone={onDone} />
      ))}
    </div>,
    document.body,
  );
}
