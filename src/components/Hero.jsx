import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimate, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { BurstLayer, useBursts } from './CraftBurst';
import { SITE } from '../config/site';
import { waLink, generalMessage } from '../lib/whatsapp';
import { scrollToId } from '../lib/scroll';
import Petals from './Petals';
import { ArrowIcon, ProductImg, RevealLines, SparkleIcon, WhatsAppIcon, useCanHover, useMediaQuery, usePrefersReducedMotion, useWebGL } from './ui';

const HeroScene = lazy(() => import('./HeroScene'));

const ease = [0.22, 1, 0.36, 1];

/** Owl keychain colourways shown on the little swing tag (cropped by `npm run images`). */
const OWLS = [
  { id: 'sky', name: 'sky blue and pink' },
  { id: 'lavender', name: 'lavender' },
  { id: 'mint', name: 'mint and peach' },
  { id: 'pink', name: 'pink' },
  { id: 'yellow', name: 'sunshine yellow' },
  { id: 'brown', name: 'cocoa brown' },
];
const owlSrc = (id) => `/images/products/owl-tag-${id}.webp`;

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
  const l4 = layer(-20);

  // scroll parallax
  const { scrollY } = useScroll();
  // (off on phones, where the copy sits directly above the cards and would slide over them)
  const still = reduced || mobile;
  const textY = useTransform(scrollY, [0, 700], [0, still ? 0 : 90]);
  const artY = useTransform(scrollY, [0, 700], [0, still ? 0 : -60]);

  // tap the crafts: each card reacts and releases its own little burst
  const { bursts, fire, done } = useBursts();
  const [tapped, setTapped] = useState(false);
  const [lilyRef, animLily] = useAnimate();
  const [potRef, animPot] = useAnimate();
  const [flyRef, animFly] = useAnimate();
  const [owlRef, animOwl] = useAnimate();
  const [owl, setOwl] = useState(0);
  useEffect(() => {
    // warm the cache so colour swaps are instant
    OWLS.forEach(({ id }) => {
      const img = new Image();
      img.src = owlSrc(id);
    });
  }, []);
  const AT = { lily: [0.42, 0.2], flowers: [0.5, 0.32], butterflies: [0.5, 0.4], pompoms: [0.5, 0.62] };
  const MEDIA = { lily: lilyRef, flowers: potRef, butterflies: flyRef, pompoms: owlRef };
  const lastTap = useRef(0);
  const play = (kind, auto = false) => {
    if (!auto) {
      setTapped(true);
      lastTap.current = Date.now();
    }
    const el = MEDIA[kind].current?.closest('.hero-card');
    if (!el) return;
    const card = el.getBoundingClientRect();
    const at = AT[kind];
    if (kind === 'lily') animLily(lilyRef.current, { rotate: [0, -5, 4, -2, 0], scale: [1, 1.06, 1] }, { duration: 0.6 });
    if (kind === 'flowers') animPot(potRef.current, { scaleY: [1, 0.9, 1.07, 0.98, 1], scaleX: [1, 1.07, 0.96, 1.01, 1] }, { duration: 0.65 });
    if (kind === 'butterflies') animFly(flyRef.current, { rotate: [0, 7, -6, 3, 0], y: [0, -8, 0] }, { duration: 0.55 });
    if (kind === 'pompoms') {
      // the tag swings on its ring, and the owl changes colour
      animOwl(el, { rotate: [0, 16, -12, 8, -4, 0] }, { duration: 1.1, ease: 'easeOut' });
      setOwl((i) => (i + 1) % OWLS.length);
    }
    if (!reduced) fire(kind, card.left + card.width * at[0], card.top + card.height * at[1], auto);
  };

  // the crafts also come alive on their own every few seconds, while the hero is on screen
  const section = useRef(null);
  const playRef = useRef(play);
  playRef.current = play;
  useEffect(() => {
    if (reduced) return undefined;
    let onScreen = true;
    let timer;
    let last = '';
    const io = new IntersectionObserver(([e]) => (onScreen = e.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] });
    if (section.current) io.observe(section.current);
    const tick = () => {
      const quietAfterTap = Date.now() - lastTap.current < 9000;
      if (onScreen && !quietAfterTap && document.visibilityState === 'visible') {
        const kinds = ['lily', 'flowers', 'butterflies', 'pompoms'].filter((k) => k !== last);
        last = kinds[Math.floor(Math.random() * kinds.length)];
        playRef.current(last, true);
      }
      timer = setTimeout(tick, 4200 + Math.random() * 3300);
    };
    timer = setTimeout(tick, 3800); // after the entrance animation settles
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [reduced]);

  const onMove = (e) => {
    if (!canHover || reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };

  return (
    <section id="home" ref={section} className="hero" onPointerMove={onMove} aria-label="Welcome">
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
            <div ref={lilyRef} className="hero-card-media">
              <ProductImg slug="blue-lily-stem" alt="Royal blue handmade lily stem" sizes="(max-width: 820px) 40vw, 18vw" priority />
            </div>
            <button className="hero-card-hit" onClick={() => play('lily')} aria-label="Tap the blue lily to scatter its petals" />
          </motion.figure>

          <motion.figure
            className="hero-card hero-arch"
            style={l2}
            initial={{ opacity: 0, y: 80, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.4, ease, delay: 0.2 }}
          >
            <div ref={potRef} className="hero-card-media hero-pot-media">
              <ProductImg
                slug="scene-golden-pot"
                alt="Handmade yellow and maroon flower pot with a pearl heart"
                sizes="(max-width: 820px) 70vw, 30vw"
                priority
              />
            </div>
            <button className="hero-card-hit" onClick={() => play('flowers')} aria-label="Tap the flower pot to make little flowers pop" />
          </motion.figure>

          <motion.figure
            className="hero-card hero-polaroid"
            style={l3}
            initial={{ opacity: 0, rotate: 16, y: 60 }}
            animate={{ opacity: 1, rotate: 7, y: 0 }}
            transition={{ duration: 1.3, ease, delay: 0.6 }}
          >
            <div ref={flyRef} className="hero-card-media">
              <ProductImg slug="scene-butterfly" alt="Pink and blue handmade butterfly keychain" sizes="(max-width: 820px) 35vw, 14vw" priority />
            </div>
            <figcaption>made by hand ♡</figcaption>
            <button className="hero-card-hit" onClick={() => play('butterflies')} aria-label="Tap the butterfly to set butterflies free" />
          </motion.figure>

          <motion.div className="hero-owl-wrap" style={l4}>
            <motion.figure
              ref={owlRef}
              className="hero-card hero-owl"
              initial={{ opacity: 0, y: -40, rotate: -10 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 1.3, ease, delay: 0.75 }}
            >
              <span className="hero-owl-eyelet" aria-hidden="true" />
              <AnimatePresence initial={false}>
                <motion.img
                  key={OWLS[owl].id}
                  className="hero-owl-img"
                  src={owlSrc(OWLS[owl].id)}
                  alt={`Handmade ${OWLS[owl].name} owl keychain`}
                  initial={{ opacity: 0, scale: 0.85, rotateY: 70 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  exit={{ opacity: 0, scale: 1.08, rotateY: -70 }}
                  transition={{ duration: 0.55, ease }}
                  draggable="false"
                />
              </AnimatePresence>
              <button
                className="hero-card-hit"
                onClick={() => play('pompoms')}
                aria-label="Tap the owl keychain to see another colour"
              />
            </motion.figure>
          </motion.div>

          <AnimatePresence>
            {!tapped && (
              <motion.span
                className="hero-hint"
                aria-hidden="true"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
                transition={{ delay: 2.2, duration: 0.6 }}
              >
                <span className="hero-hint-dot" /> Tap a craft ✿
              </motion.span>
            )}
          </AnimatePresence>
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
      <BurstLayer bursts={bursts} onDone={done} />
    </section>
  );
}
