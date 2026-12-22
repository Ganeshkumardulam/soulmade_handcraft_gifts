import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';

/**
 * Playful tap reactions for the hero crafts:
 *   lily       – royal-blue lily petals burst out and drift down
 *   flowers    – little yellow & maroon blooms spring out of the pot like a fountain
 *   butterflies – pink & blue butterflies flutter out and fly away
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
let uid = 0;

export function useBursts(max = 5) {
  const [bursts, setBursts] = useState([]);
  const fire = useCallback(
    (kind, x, y, gentle = false) => {
      const small = window.innerWidth < 700;
      let particles = make(kind, small);
      // ambient (auto-played) bursts are lighter than a real tap
      if (gentle) particles = particles.slice(0, Math.max(3, Math.round(particles.length * 0.6)));
      setBursts((list) => [...list.slice(-(max - 1)), { id: ++uid, kind, x, y, small, particles }]);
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
        maroon: Math.random() < 0.45,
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

const LilyPetal = ({ shade }) => (
  <svg viewBox="0 0 55 100" width="100%" height="100%" aria-hidden="true">
    <defs>
      <linearGradient id={`lp-${shade}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={shade === 'light' ? '#6E7BFF' : '#3B47E0'} />
        <stop offset="1" stopColor={shade === 'light' ? '#2D36B8' : '#1B1F8A'} />
      </linearGradient>
    </defs>
    <path d="M27 2 C48 24 54 60 27 98 C0 60 6 24 27 2Z" fill={`url(#lp-${shade})`} />
    <path d="M27 10 C30 40 30 70 27 92" stroke="#fff" strokeOpacity=".5" strokeWidth="2.5" fill="none" />
    <path d="M27 14 C38 32 42 52 36 70" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" fill="none" />
  </svg>
);

const LittleFlower = ({ maroon }) => {
  const petal = maroon ? '#8E1F32' : '#F7C531';
  const edge = maroon ? '#6A1424' : '#E0A912';
  const centre = maroon ? '#F7C531' : '#7A1B2B';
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

/** Like the handmade butterfly keychain: pink pile wings around royal-blue, pearl body. */
function Butterfly({ flap }) {
  const wing = (dir) => (
    <motion.svg
      viewBox="0 0 50 60"
      className={`bf-wing bf-${dir}`}
      animate={{ scaleX: [1, 0.45, 1] }}
      transition={{ duration: flap, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      <g transform={dir === 'l' ? '' : 'translate(50 0) scale(-1 1)'}>
        <path d="M50 28 C40 4 14 -2 6 10 C0 20 10 30 50 30Z" fill="#F07BB6" />
        <path d="M50 30 C26 30 6 40 12 52 C18 62 40 54 50 32Z" fill="#F07BB6" />
        <path d="M47 28 C38 11 19 7 13 14 C9 20 17 27 47 29Z" fill="#2730A6" />
        <path d="M47 31 C29 33 15 40 18 48 C22 55 38 49 47 33Z" fill="#2730A6" />
      </g>
    </motion.svg>
  );
  return (
    <div className="bf">
      {wing('l')}
      {wing('r')}
      <span className="bf-body" />
      <svg className="bf-antennae" viewBox="0 0 30 20" aria-hidden="true">
        <path d="M15 20 C13 10 8 6 4 5" stroke="#F07BB6" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M15 20 C17 10 22 6 26 5" stroke="#F07BB6" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="4" cy="5" r="2.4" fill="#F07BB6" />
        <circle cx="26" cy="5" r="2.4" fill="#F07BB6" />
      </svg>
    </div>
  );
}

/* ── layer ──────────────────────────────────────────────────────────── */

function Burst({ burst, onDone }) {
  const { kind, x, y, particles } = burst;
  useEffect(() => {
    const longest = Math.max(...particles.map((p) => p.dur + p.delay));
    const t = setTimeout(() => onDone(burst.id), (longest + 0.2) * 1000);
    return () => clearTimeout(t);
  }, [burst.id, particles, onDone]);

  const ring = { lily: '#3B47E0', flowers: '#C5A46D', pompoms: '#B79CE8' }[kind] ?? '#F07BB6';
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
              <Butterfly flap={p.flap} />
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
              <LilyPetal shade={p.shade} />
            ) : kind === 'pompoms' ? (
              <span className="pompom" style={{ '--c1': p.colour[0], '--c2': p.colour[1] }} />
            ) : (
              <LittleFlower maroon={p.maroon} />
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
