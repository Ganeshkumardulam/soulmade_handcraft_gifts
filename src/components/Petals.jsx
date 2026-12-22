import { useMemo } from 'react';
import { motion } from 'framer-motion';

const COLORS = ['#EBCBC8', '#C98F91', '#F2D9D4', '#E3B9B3', '#D9C29A'];

/** Soft petals drifting down: lightweight SVG + transforms only. */
export default function Petals({ count = 9 }) {
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: (i / count) * 100 + Math.random() * (100 / count),
        size: 12 + Math.random() * 14,
        duration: 14 + Math.random() * 10,
        delay: -Math.random() * 20,
        sway: 30 + Math.random() * 50,
        spin: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 240),
        color: COLORS[i % COLORS.length],
      })),
    [count]
  );

  return (
    <div className="petals" aria-hidden="true">
      {petals.map((p) => (
        <motion.svg
          key={p.id}
          viewBox="0 0 30 40"
          width={p.size}
          height={p.size * 1.3}
          style={{ left: `${p.left}%` }}
          initial={{ y: '-10vh', x: 0, rotate: 0, opacity: 0 }}
          animate={{
            y: ['-10vh', '110vh'],
            x: [0, p.sway, -p.sway / 2, p.sway / 3, 0],
            rotate: [0, p.spin],
            opacity: [0, 0.85, 0.85, 0],
          }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
        >
          <path d="M15 0C25 10 30 22 15 40 0 22 5 10 15 0Z" fill={p.color} />
          <path d="M15 6 15 34" stroke="#fff" strokeOpacity=".45" strokeWidth=".8" />
        </motion.svg>
      ))}
    </div>
  );
}
