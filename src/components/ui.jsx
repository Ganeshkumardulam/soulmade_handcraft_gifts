import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { illustrationImage, productImage } from '../data/catalog';

/* ── hooks ─────────────────────────────────────────── */

export function useMediaQuery(query) {
  const get = () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
export const useCanHover = () => useMediaQuery('(hover: hover) and (pointer: fine)');

let webglSupport;
/** True when the browser can create a WebGL context (checked once per page). */
export function useWebGL() {
  const [ok, setOk] = useState(() => webglSupport ?? false);
  useEffect(() => {
    if (webglSupport === undefined) {
      try {
        const c = document.createElement('canvas');
        webglSupport = !!(c.getContext('webgl2') || c.getContext('webgl'));
      } catch {
        webglSupport = false;
      }
    }
    setOk(webglSupport);
  }, []);
  return ok;
}

/* ── responsive product photo with soft fade-in ────── */

export function ProductImg({ slug, alt, sizes = '(max-width: 768px) 90vw, 40vw', priority = false, className = '' }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <img
      className={`pimg ${loaded ? 'is-loaded' : ''} ${className}`}
      src={productImage(slug, 'lg')}
      srcSet={`${productImage(slug, 'sm')} 640w, ${productImage(slug, 'lg')} 1400w`}
      sizes={sizes}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      ref={(el) => {
        if (el?.complete && el.naturalWidth && !loaded) setLoaded(true);
      }}
    />
  );
}

/* ── brand illustration (alt text marks it as an illustration, not a product photo) ── */

export function IllustrationImg({ slug, alt, sizes = '(max-width: 768px) 90vw, 40vw' }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="illustration">
      <img
        className={`pimg ${loaded ? 'is-loaded' : ''}`}
        src={illustrationImage(slug, 'lg')}
        srcSet={`${illustrationImage(slug, 'sm')} 640w, ${illustrationImage(slug, 'lg')} 1400w`}
        sizes={sizes}
        alt={`${alt} (illustration)`}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        ref={(el) => {
          if (el?.complete && el.naturalWidth && !loaded) setLoaded(true);
        }}
      />
    </div>
  );
}

/* ── text reveal (line by line, masked) ────────────── */

const ease = [0.22, 1, 0.36, 1];

export function RevealLines({ lines, as: Tag = 'h2', className = '', delay = 0, immediate = false }) {
  const animateProps = immediate
    ? { animate: 'show' }
    : { whileInView: 'show', viewport: { once: true, margin: '-60px' } };
  return (
    <Tag className={className}>
      <motion.span initial="hidden" {...animateProps} style={{ display: 'block' }}>
        {lines.map((line, i) => (
          <span className="reveal-mask" key={i}>
            <motion.span
              className="reveal-line"
              variants={{
                hidden: { y: '110%', opacity: 0 },
                show: { y: '0%', opacity: 1, transition: { duration: 1, ease, delay: delay + i * 0.12 } },
              }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

export function FadeUp({ children, delay = 0, className = '', as = 'div', ...rest }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, ease, delay }}
      {...rest}
    >
      {children}
    </M>
  );
}

export function SectionHeading({ eyebrow, lines, intro, align = 'center', id }) {
  return (
    <header className={`section-heading align-${align}`}>
      {eyebrow && (
        <FadeUp as="p" className="eyebrow">
          {eyebrow}
        </FadeUp>
      )}
      <RevealLines lines={lines} className="display-2" as="h2" />
      {intro && (
        <FadeUp as="p" className="section-intro" delay={0.2} id={id}>
          {intro}
        </FadeUp>
      )}
    </header>
  );
}

/* ── icons ─────────────────────────────────────────── */

export const WhatsAppIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.56.93.95-3.47-.23-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.44-9.43a9.37 9.37 0 0 1 6.67 2.77 9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.24 9.43-9.44 9.43m8.03-17.46A11.3 11.3 0 0 0 12.05.72C5.8.72.7 5.8.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.65l6.05-1.59a11.3 11.3 0 0 0 5.4 1.38h.01c6.26 0 11.35-5.09 11.36-11.35 0-3.03-1.18-5.89-3.33-8.03" />
  </svg>
);

export const InstagramIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const ArrowIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SparkleIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" />
  </svg>
);

/* ── placeholder art for categories without photos yet ── */

export function PlaceholderArt({ kind, label = 'Photos coming soon' }) {
  return (
    <div className={`placeholder-art placeholder-${kind}`} role="img" aria-label={`${label} (placeholder artwork)`}>
      <span className="ph-blob b1" />
      <span className="ph-blob b2" />
      <span className="ph-blob b3" />
      <span className="ph-label">
        <SparkleIcon size={10} /> {label}
      </span>
    </div>
  );
}
