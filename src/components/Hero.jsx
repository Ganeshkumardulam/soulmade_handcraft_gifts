import { lazy, Suspense, useEffect, useState } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { SITE } from '../config/site';
import { waLink, generalMessage } from '../lib/whatsapp';
import { scrollToId } from '../lib/scroll';
import Petals from './Petals';
import { ArrowIcon, ProductImg, RevealLines, SparkleIcon, WhatsAppIcon, useCanHover, useMediaQuery, usePrefersReducedMotion } from './ui';

const HeroScene = lazy(() => import('./HeroScene'));

const ease = [0.22, 1, 0.36, 1];

function useWebGL() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      setOk(!!(c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      setOk(false);
    }
  }, []);
  return ok;
}

export default function Hero() {
  const reduced = usePrefersReducedMotion();
  const canHover = useCanHover();
  const mobile = useMediaQuery('(max-width: 820px)');
  const webgl = useWebGL();

  // pointer parallax for layered photographs
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const layer = (depth) => ({
    x: useTransform(sx, (v) => v * depth),
    y: useTransform(sy, (v) => v * depth),
  });
  const l1 = layer(-14);
  const l2 = layer(22);
  const l3 = layer(34);
  const l4 = layer(-26);

  // scroll parallax
  const { scrollY } = useScroll();
  const textY = useTransform(scrollY, [0, 700], [0, reduced ? 0 : 90]);
  const artY = useTransform(scrollY, [0, 700], [0, reduced ? 0 : -60]);

  const onMove = (e) => {
    if (!canHover || reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };

  return (
    <section id="home" className="hero" onPointerMove={onMove} aria-label="Welcome">
      <div className="hero-bg" aria-hidden="true">
        <span className="glow g1" />
        <span className="glow g2" />
        <span className="glow g3" />
      </div>
      {!reduced && webgl && (
        <Suspense fallback={null}>
          <HeroScene mobile={mobile} />
        </Suspense>
      )}
      {!reduced && <Petals count={mobile ? 5 : 10} />}

      <div className="container hero-grid">
        <motion.div className="hero-copy" style={{ y: textY }}>
          <motion.p
            className="eyebrow"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.1 }}
          >
            <SparkleIcon size={11} /> {SITE.name}
          </motion.p>

          <RevealLines
            as="h1"
            className="display-1"
            immediate
            delay={0.2}
            lines={[
              <>Handmade with <em>Love</em>,</>,
              <>Created to be</>,
              <em className="accent">Cherished.</em>,
            ]}
          />

          <motion.p
            className="hero-lead"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.75 }}
          >
            Thoughtfully crafted gifts, delicate floral creations and personalized treasures made with love and
            creativity.
          </motion.p>

          <motion.div
            className="hero-ctas"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.9 }}
          >
            <button className="btn btn-primary" onClick={() => scrollToId('creations')}>
              Explore Our Creations <ArrowIcon />
            </button>
            <button className="btn btn-ghost" onClick={() => scrollToId('custom')}>
              Customize Your Gift
            </button>
          </motion.div>

          <motion.a
            className="hero-wa"
            href={waLink(generalMessage())}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.1 }}
          >
            <span className="hero-wa-icon">
              <WhatsAppIcon size={18} />
            </span>
            <span>
              <strong>Chat with us on WhatsApp</strong>
              <small>Share your idea, and we’ll craft it by hand</small>
            </span>
          </motion.a>
        </motion.div>

        <motion.div className="hero-art" style={{ y: artY }}>
          <motion.figure
            className="hero-card hero-card-back"
            style={l1}
            initial={{ opacity: 0, rotate: -14, y: 60 }}
            animate={{ opacity: 1, rotate: -8, y: 0 }}
            transition={{ duration: 1.3, ease, delay: 0.35 }}
          >
            <ProductImg slug="blue-lily-stem" alt="Royal blue handmade lily stem" sizes="(max-width: 820px) 40vw, 18vw" priority />
          </motion.figure>

          <motion.figure
            className="hero-card hero-arch"
            style={l2}
            initial={{ opacity: 0, y: 80, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.4, ease, delay: 0.2 }}
          >
            <ProductImg
              slug="golden-heart-pot-table"
              alt="Handmade yellow and maroon flower pot with a pearl heart"
              sizes="(max-width: 820px) 70vw, 30vw"
              priority
            />
          </motion.figure>

          <motion.figure
            className="hero-card hero-polaroid"
            style={l3}
            initial={{ opacity: 0, rotate: 16, y: 60 }}
            animate={{ opacity: 1, rotate: 7, y: 0 }}
            transition={{ duration: 1.3, ease, delay: 0.6 }}
          >
            <ProductImg slug="butterfly-keychain" alt="Pink and blue handmade butterfly keychain" sizes="(max-width: 820px) 35vw, 14vw" priority />
            <figcaption>made by hand ♡</figcaption>
          </motion.figure>

          <motion.div
            className="hero-medallion"
            style={l4}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease, delay: 0.9 }}
          >
            <svg className="medallion-ring" viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path id="ringPath" d="M100,100 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0" />
              </defs>
              <text>
                <textPath href="#ringPath" startOffset="0">
                  handmade with love ✿ created to be cherished ✿ soulmade ✿
                </textPath>
              </text>
            </svg>
            <img src={SITE.logo.full} alt={`${SITE.name} logo`} width="150" height="150" />
          </motion.div>
        </motion.div>
      </div>

      <motion.button
        className="scroll-cue"
        onClick={() => scrollToId('categories')}
        aria-label="Scroll to categories"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
      >
        <span className="scroll-cue-line" />
        <span>Scroll</span>
      </motion.button>
    </section>
  );
}
