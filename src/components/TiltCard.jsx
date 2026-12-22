import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useCanHover, usePrefersReducedMotion } from './ui';

/** Subtle 3D tilt that follows the pointer, with a soft moving sheen. Disabled on touch & reduced motion. */
export default function TiltCard({ children, className = '', max = 7, ...rest }) {
  const canHover = useCanHover();
  const reduced = usePrefersReducedMotion();
  const active = canHover && !reduced;

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 150, damping: 18 };
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const sheenX = useTransform(px, [0, 1], ['0%', '100%']);
  const sheenY = useTransform(py, [0, 1], ['0%', '100%']);
  const sheen = useTransform(
    [sheenX, sheenY],
    ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,.35), transparent 55%)`
  );

  const onMove = (e) => {
    if (!active) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      className={`tilt ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={active ? { rotateX, rotateY, transformPerspective: 1100 } : undefined}
      {...rest}
    >
      {children}
      {active && (
        <motion.span
          className="tilt-sheen"
          aria-hidden="true"
          style={{ background: sheen }}
        />
      )}
    </motion.div>
  );
}
