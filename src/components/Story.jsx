import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FadeUp, ProductImg, RevealLines, SparkleIcon } from './ui';

gsap.registerPlugin(ScrollTrigger);

const COLLAGE = [
  { slug: 'family-photo-frame', alt: 'Handmade family photo frame with flowers and bunnies', cls: 'c1', speed: -60 },
  { slug: 'bunny-pot-blue', alt: 'Royal blue bunny blossoms in a sky-blue hello pot', cls: 'c2', speed: 40 },
  { slug: 'lily-stem-pink', alt: 'Pink handmade lily with a pink bow on a Best Wishes card', cls: 'c3', speed: -100 },
  { slug: 'owl-keychain-lavender', alt: 'Lavender handmade owl keychain', cls: 'c4', speed: 70 },
];

const VALUES = [
  { title: 'Made one at a time', text: 'Every petal, loop and letter is shaped by hand. No two pieces are ever exactly alike.' },
  { title: 'Personal to you', text: 'Names, photos, colours and words, each gift is shaped around the person receiving it.' },
  { title: 'Patience in every detail', text: 'Small pearls, neat braids and careful finishing turn simple materials into keepsakes.' },
];

export default function Story() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 821px)', () => {
        gsap.utils.toArray('.story-photo').forEach((el) => {
          gsap.to(el, {
            y: Number(el.dataset.speed),
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
          });
        });
        gsap.fromTo(
          '.story-photo .story-photo-inner',
          { clipPath: 'inset(18% 12% 18% 12% round 28px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 28px)',
            ease: 'power2.out',
            stagger: 0.12,
            scrollTrigger: { trigger: '.story-collage', start: 'top 85%', end: 'top 30%', scrub: 0.6 },
          }
        );
        gsap.to('.story-thread path', {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 60%', scrub: 1 },
        });
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section id="about" className="section story" ref={root}>
      <svg className="story-thread" viewBox="0 0 1200 900" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M-20 120 C 220 40, 380 260, 560 180 S 900 60, 1000 260 S 1180 520, 900 640 S 420 760, 260 860"
          fill="none"
          stroke="#C5A46D"
          strokeWidth="1.4"
          strokeDasharray="2400"
          strokeDashoffset="2400"
          strokeLinecap="round"
        />
      </svg>

      <div className="container story-grid">
        <div className="story-collage">
          {COLLAGE.map((c) => (
            <figure key={c.slug} className={`story-photo ${c.cls}`} data-speed={c.speed}>
              <div className="story-photo-inner">
                <ProductImg slug={c.slug} alt={c.alt} sizes="(max-width: 820px) 45vw, 22vw" />
              </div>
            </figure>
          ))}
          <div className="story-stamp" aria-hidden="true">
            <SparkleIcon size={12} />
            <span>handmade</span>
            <em>with love</em>
          </div>
        </div>

        <div className="story-copy">
          <FadeUp as="p" className="eyebrow">
            About Us · Our Story
          </FadeUp>
          <RevealLines lines={[<>Every Creation</>, <>Has a <em className="accent">Story.</em></>]} className="display-2" />
          <FadeUp as="p" className="story-lead" delay={0.15}>
            Behind every creation is a little imagination, a lot of patience and a whole lot of love. Each piece is
            carefully handmade with attention to every little detail, turning simple materials into meaningful memories.
          </FadeUp>
          <div className="values">
            {VALUES.map((v, i) => (
              <FadeUp key={v.title} className="value" delay={0.2 + i * 0.1}>
                <span className="value-num">0{i + 1}</span>
                <div>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
