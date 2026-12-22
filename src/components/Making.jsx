import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { scrollToId } from '../lib/scroll';
import { STAGE_ENDS, STAGE_STARTS } from './makingStages';
import { ArrowIcon, ProductImg, SparkleIcon, useMediaQuery, usePrefersReducedMotion, useWebGL } from './ui';

const MakingScene = lazy(() => import('./MakingScene'));

const STEPS = [
  {
    title: 'Shape',
    text: 'Soft pipe cleaners are twisted, looped and shaped into petals, one by one.',
  },
  {
    title: 'Pour',
    text: 'Resin is mixed and poured into a mould, with tiny flowers set inside.',
  },
  {
    title: 'Set & polish',
    text: 'Once fully cured, the piece is released, polished and fitted with its keyring.',
  },
  {
    title: 'Ready to gift',
    text: 'Every piece is checked, wrapped with care and made ready to be cherished.',
  },
];

const stepFor = (p) => {
  let s = 0;
  STAGE_STARTS.forEach((start, i) => {
    if (p >= start) s = i;
  });
  return s;
};

/** Mounts once the section is near, and reports whether it is on screen. */
function useNearAndVisible(ref) {
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const nearIO = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '800px 0px' });
    const visIO = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    nearIO.observe(el);
    visIO.observe(el);
    return () => {
      nearIO.disconnect();
      visIO.disconnect();
    };
  }, [ref]);
  return { near, visible };
}

export default function Making() {
  const section = useRef(null);
  const reduced = usePrefersReducedMotion();
  const mobile = useMediaQuery('(max-width: 820px)');
  const webgl = useWebGL();
  const scrolly = webgl && !reduced; // scroll-driven when animation is welcome
  const { near, visible } = useNearAndVisible(section);

  const progressRef = useRef(0);
  const [step, setStep] = useState(0);

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!scrolly) return;
    progressRef.current = v;
    const s = stepFor(v);
    setStep((prev) => (prev === s ? prev : s));
  });

  // reduced motion: the chosen step drives the (static) scene
  useEffect(() => {
    if (!scrolly) progressRef.current = STAGE_ENDS[step];
  }, [scrolly, step]);

  const goTo = (i) => {
    if (!scrolly) {
      setStep(i);
      return;
    }
    const el = section.current;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    const target = STAGE_STARTS[i] + (i === 0 ? 0 : 0.06);
    window.scrollTo({ top: top + travel * target, behavior: 'smooth' });
  };

  return (
    <section id="making" ref={section} className={`making ${scrolly ? 'is-scrolly' : 'is-static'}`} aria-labelledby="making-title">
      <div className="making-sticky">
        <div className="container making-layout">
          <header className="making-head">
            <p className="eyebrow">
              <SparkleIcon size={11} /> The Making
            </p>
            <h2 id="making-title" className="display-2">
              Watch a Gift <br className="making-br" />
              <em className="accent">Come to Life</em>
            </h2>
            <p className="making-intro">
              {scrolly ? 'Keep scrolling to see how a piece takes shape, step by step.' : 'How a piece takes shape, step by step.'}
            </p>
          </header>

          <div className="making-stage">
            {webgl && near ? (
              <Suspense fallback={<div className="making-loading" />}>
                <MakingScene progressRef={progressRef} reduced={!scrolly} mobile={mobile} active={visible} invalidateKey={step} />
              </Suspense>
            ) : !webgl ? (
              <div className="making-fallback">
                <ProductImg slug="scene-keychain-gift" alt="Handmade butterfly keychain in a gift box" sizes="(max-width: 820px) 92vw, 45vw" />
              </div>
            ) : (
              <div className="making-loading" />
            )}
          </div>

          <div className="making-steps">
            <ol className="making-list" aria-label="Steps">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <button
                    className={`making-step ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}
                    onClick={() => goTo(i)}
                    aria-current={i === step ? 'step' : undefined}
                  >
                    <span className="making-num">{i + 1}</span>
                    <span className="making-step-body">
                      <strong>{s.title}</strong>
                      <span className="making-step-text">{s.text}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            {/* phones: one caption for the current step, swapped in place */}
            <div className="making-caption" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={step}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <strong>{STEPS[step].title}.</strong> {STEPS[step].text}
                </motion.p>
              </AnimatePresence>
            </div>

            {scrolly && (
              <div className="making-progress" aria-hidden="true">
                <motion.span style={{ scaleX: bar }} />
              </div>
            )}

            <button className="btn btn-primary making-cta" onClick={() => scrollToId('custom')}>
              Start Your Own <ArrowIcon />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
