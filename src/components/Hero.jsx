import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimate, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { BUNNY_TINTS, BUTTERFLY_TINTS, BurstLayer, LILY_TINTS, POT_TINTS, useBursts } from './CraftBurst';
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

/** Lily stem colourways shown on the Best Wishes card (cropped by `npm run images`). */
const LILIES = [
  { id: 'blue', name: 'royal blue' },
  { id: 'red', name: 'red' },
  { id: 'pink', name: 'pink' },
  { id: 'white', name: 'white' },
  { id: 'yellow', name: 'sunshine yellow' },
  { id: 'orange', name: 'orange' },
];
const lilySrc = (id) => `/images/products/lily-tag-${id}.webp`;

/** “Hello” bunny pot colourways shown on the little top-left card (cropped by `npm run images`). */
const BUNNIES = [
  { id: 'blue', name: 'royal blue' },
  { id: 'pink', name: 'pink' },
  { id: 'lavender', name: 'lavender' },
  { id: 'brown', name: 'cocoa brown' },
  { id: 'red', name: 'red' },
  { id: 'mint', name: 'mint green' },
];
const bunnySrc = (id) => `/images/products/bunny-tag-${id}.webp`;

/** Flower pot and butterfly keychain colourways, each in its own styled set (`npm run scenes`). */
const POTS = [
  { id: 'yellow', name: 'yellow and maroon' },
  { id: 'pink', name: 'pink and magenta' },
  { id: 'lavender', name: 'lavender and purple' },
  { id: 'white', name: 'white and red' },
  { id: 'blue', name: 'sky blue and navy' },
  { id: 'peach', name: 'peach and orange' },
];
const FLIES = [
  { id: 'pink', name: 'pink and royal blue' },
  { id: 'lavender', name: 'lavender and purple' },
  { id: 'sky', name: 'sky blue and navy' },
  { id: 'yellow', name: 'yellow and orange' },
  { id: 'mint', name: 'mint and green' },
  { id: 'red', name: 'cream and red' },
];
const POT_SIZES = '(max-width: 820px) 70vw, 30vw';
const FLY_SIZES = '(max-width: 820px) 35vw, 14vw';
/** Fetch a scene ahead of time with the same srcset, so the browser caches the file it will use. */
function preloadScene(slug, sizes) {
  const img = new Image();
  img.sizes = sizes;
  img.srcset = `/images/products/${slug}-sm.webp 640w, /images/products/${slug}-lg.webp 1400w`;
}
const swap = {
  initial: { opacity: 0, scale: 1.05 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.97 },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
};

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
  const l5 = layer(28);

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
  const [bunnyRef, animBunny] = useAnimate();
  const [owl, setOwl] = useState(0);
  const [lily, setLily] = useState(0);
  const [pot, setPot] = useState(0);
  const [fly, setFly] = useState(0);
  const [bunny, setBunny] = useState(0);
  // the next colourway of each set is fetched while the current one is showing
  useEffect(() => preloadScene(`scene-pot-${POTS[(pot + 1) % POTS.length].id}`, POT_SIZES), [pot]);
  useEffect(() => preloadScene(`scene-butterfly-${FLIES[(fly + 1) % FLIES.length].id}`, FLY_SIZES), [fly]);
  useEffect(() => {
    // warm the cache so colour swaps are instant
    [...OWLS.map(({ id }) => owlSrc(id)), ...LILIES.slice(1).map(({ id }) => lilySrc(id)), ...BUNNIES.slice(1).map(({ id }) => bunnySrc(id))].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);
  const AT = { lily: [0.44, 0.15], flowers: [0.5, 0.32], butterflies: [0.5, 0.4], pompoms: [0.5, 0.62], bunnies: [0.5, 0.35] };
  const MEDIA = { lily: lilyRef, flowers: potRef, butterflies: flyRef, pompoms: owlRef, bunnies: bunnyRef };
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
    if (kind === 'lily') {
      // the petals scatter, and a lily in the next colour blooms in their place
      animLily(lilyRef.current, { rotate: [0, -5, 4, -2, 0], scale: [1, 1.06, 1] }, { duration: 0.6 });
      setLily((i) => (i + 1) % LILIES.length);
    }
    if (kind === 'flowers') {
      // the blooms spill out, and the pot comes back in its next colourway
      animPot(potRef.current, { scaleY: [1, 0.9, 1.07, 0.98, 1], scaleX: [1, 1.07, 0.96, 1.01, 1] }, { duration: 0.65 });
      setPot((i) => (i + 1) % POTS.length);
    }
    if (kind === 'butterflies') {
      // the butterflies fly off, and a keychain in another colour hangs in their place
      animFly(flyRef.current, { rotate: [0, 7, -6, 3, 0], y: [0, -8, 0] }, { duration: 0.55 });
      setFly((i) => (i + 1) % FLIES.length);
    }
    if (kind === 'pompoms') {
      // the tag swings on its ring, and the owl changes colour
      animOwl(el, { rotate: [0, 16, -12, 8, -4, 0] }, { duration: 1.1, ease: 'easeOut' });
      setOwl((i) => (i + 1) % OWLS.length);
    }
    if (kind === 'bunnies') {
      // the pot hops, its bunnies bound away, and it lands in the next colourway
      animBunny(bunnyRef.current, { y: [0, -14, 0, -6, 0], scaleY: [1, 0.9, 1.06, 0.97, 1] }, { duration: 0.7 });
      setBunny((i) => (i + 1) % BUNNIES.length);
    }
    const tint =
      {
        lily: LILY_TINTS[LILIES[lily].id],
        flowers: POT_TINTS[POTS[pot].id],
        butterflies: BUTTERFLY_TINTS[FLIES[fly].id],
        bunnies: BUNNY_TINTS[BUNNIES[bunny].id],
      }[kind] ?? null;
    if (!reduced) fire(kind, card.left + card.width * at[0], card.top + card.height * at[1], auto, tint);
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
        const kinds = ['lily', 'flowers', 'butterflies', 'pompoms', 'bunnies'].filter((k) => k !== last);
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
            <div ref={lilyRef} className="hero-card-media hero-lily-media">
              <AnimatePresence initial={false}>
                <motion.img
                  key={LILIES[lily].id}
                  className="hero-lily-img"
                  src={lilySrc(LILIES[lily].id)}
                  alt={`Handmade ${LILIES[lily].name} lily stem on a Best Wishes card`}
                  initial={{ opacity: 0, scale: 0.9, rotateY: 70 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  exit={{ opacity: 0, scale: 1.06, rotateY: -70 }}
                  transition={{ duration: 0.6, ease }}
                  fetchPriority={lily === 0 ? 'high' : undefined}
                  draggable="false"
                />
              </AnimatePresence>
            </div>
            <button
              className="hero-card-hit"
              onClick={() => play('lily')}
              aria-label="Tap the lily to scatter its petals and see another colour"
            />
          </motion.figure>

          <motion.figure
            className="hero-card hero-arch"
            style={l2}
            initial={{ opacity: 0, y: 80, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.4, ease, delay: 0.2 }}
          >
            <div ref={potRef} className="hero-card-media hero-pot-media hero-swap">
              <AnimatePresence initial={false}>
                <motion.div key={POTS[pot].id} className="hero-swap-layer" {...swap}>
                  <ProductImg
                    slug={`scene-pot-${POTS[pot].id}`}
                    alt={`Handmade ${POTS[pot].name} flower pot with a pearl heart`}
                    sizes={POT_SIZES}
                    priority={pot === 0}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
            <button
              className="hero-card-hit"
              onClick={() => play('flowers')}
              aria-label="Tap the flower pot to make little flowers pop and see another colour"
            />
          </motion.figure>

          <motion.figure
            className="hero-card hero-polaroid"
            style={l3}
            initial={{ opacity: 0, rotate: 16, y: 60 }}
            animate={{ opacity: 1, rotate: 7, y: 0 }}
            transition={{ duration: 1.3, ease, delay: 0.6 }}
          >
            <div ref={flyRef} className="hero-card-media hero-swap">
              <AnimatePresence initial={false}>
                <motion.div key={FLIES[fly].id} className="hero-swap-layer" {...swap}>
                  <ProductImg
                    slug={`scene-butterfly-${FLIES[fly].id}`}
                    alt={`Handmade ${FLIES[fly].name} butterfly keychain`}
                    sizes={FLY_SIZES}
                    priority={fly === 0}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
            <figcaption>made by hand ♡</figcaption>
            <button className="hero-card-hit" onClick={() => play('butterflies')} aria-label="Tap the butterfly to set butterflies free and see another colour" />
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

          <motion.figure
            className="hero-card hero-bunny"
            style={l5}
            initial={{ opacity: 0, y: -30, rotate: 4 }}
            animate={{ opacity: 1, y: 0, rotate: -6 }}
            transition={{ duration: 1.2, ease, delay: 0.85 }}
          >
            <div ref={bunnyRef} className="hero-card-media hero-bunny-media">
              <AnimatePresence initial={false}>
                <motion.img
                  key={BUNNIES[bunny].id}
                  className="hero-bunny-img"
                  src={bunnySrc(BUNNIES[bunny].id)}
                  alt={`Handmade ${BUNNIES[bunny].name} “hello” bunny blossom pot`}
                  initial={{ opacity: 0, scale: 0.85, rotateY: 70 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  exit={{ opacity: 0, scale: 1.08, rotateY: -70 }}
                  transition={{ duration: 0.55, ease }}
                  draggable="false"
                />
              </AnimatePresence>
            </div>
            <button
              className="hero-card-hit"
              onClick={() => play('bunnies')}
              aria-label="Tap the bunny pot to make the bunnies hop and see another colour"
            />
          </motion.figure>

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
