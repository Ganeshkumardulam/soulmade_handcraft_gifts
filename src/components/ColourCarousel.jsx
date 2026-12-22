import { useEffect, useRef, useState } from 'react';
import { ArrowIcon, ProductImg, useCanHover, usePrefersReducedMotion } from './ui';

/**
 * Product photo that shows every colourway of a craft:
 *  - swipe the photo sideways (native scroll-snap, smooth on phones),
 *  - tap a colour swatch to jump to it, or use the arrows (mouse users),
 *  - while the card is on screen it gently moves through the colours by itself,
 *    and stops for good as soon as the visitor touches it.
 * Tapping the photo opens the product with that colourway selected.
 */
export default function ColourCarousel({ product, sizes, active, onActive, onOpen, delay = 0 }) {
  const { colours } = product;
  const track = useRef(null);
  const root = useRef(null);
  const touched = useRef(false);
  const reduced = usePrefersReducedMotion();
  const canHover = useCanHover();
  const [hover, setHover] = useState(false);

  const go = (i, smooth = true) => {
    const el = track.current;
    if (!el) return;
    const n = colours.length;
    const to = ((i % n) + n) % n;
    el.scrollTo({ left: to * el.clientWidth, behavior: smooth && !reduced ? 'smooth' : 'auto' });
    onActive(to);
  };
  const stop = () => {
    touched.current = true;
  };

  // follow the swipe
  const onScroll = () => {
    const el = track.current;
    if (!el?.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== active && i >= 0 && i < colours.length) onActive(i);
  };

  const activeRef = useRef(active);
  activeRef.current = active;

  // keep the slide aligned if the card changes width (rotation, filter change)
  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      el.scrollTo({ left: activeRef.current * width, behavior: 'auto' });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // gentle autoplay while visible, until the visitor interacts
  const hoverRef = useRef(hover);
  hoverRef.current = hover;
  useEffect(() => {
    if (reduced || !root.current) return undefined;
    let visible = false;
    let timer;
    const io = new IntersectionObserver(([e]) => (visible = e.intersectionRatio >= 0.6), { threshold: [0, 0.6, 1] });
    io.observe(root.current);
    const tick = () => {
      if (touched.current) return;
      if (visible && !hoverRef.current && document.visibilityState === 'visible') go(activeRef.current + 1);
      timer = setTimeout(tick, 3400);
    };
    timer = setTimeout(tick, 2600 + delay);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, delay]);

  const current = colours[active];
  return (
    <div
      ref={root}
      className="pc"
      onPointerEnter={() => canHover && setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div className="product-media pc-media">
        <div
          ref={track}
          className="pc-track"
          onScroll={onScroll}
          onPointerDown={stop}
          onTouchStart={stop}
          onWheel={stop}
          role="group"
          aria-roledescription="carousel"
          aria-label={`${product.name} colours`}
        >
          {colours.map((c, i) => (
            <button
              key={c.id}
              className="pc-slide"
              onClick={() => onOpen(c)}
              aria-label={`View details: ${product.name}, ${c.name}`}
              tabIndex={i === active ? 0 : -1}
            >
              <ProductImg slug={c.slug} alt={`${product.name} in ${c.name.toLowerCase()}`} sizes={sizes} />
            </button>
          ))}
        </div>
        <span className="product-view" aria-hidden="true">
          View details <ArrowIcon />
        </span>
        <span className="pc-count" aria-hidden="true">
          {active + 1} / {colours.length}
        </span>
        {canHover && (
          <>
            <button
              className="pc-arrow pc-prev"
              onClick={() => {
                stop();
                go(active - 1);
              }}
              aria-label="Previous colour"
            >
              <ArrowIcon />
            </button>
            <button
              className="pc-arrow pc-next"
              onClick={() => {
                stop();
                go(active + 1);
              }}
              aria-label="Next colour"
            >
              <ArrowIcon />
            </button>
          </>
        )}
      </div>

      <div className="pc-swatches">
        <div className="pc-dots" role="group" aria-label="Choose a colour">
          {colours.map((c, i) => (
            <button
              key={c.id}
              className={`pc-dot ${i === active ? 'is-active' : ''}`}
              style={{ '--a': c.swatch[0], '--b': c.swatch[1] }}
              onClick={() => {
                stop();
                go(i);
              }}
              aria-label={`Show ${c.name.toLowerCase()}`}
              aria-pressed={i === active}
              title={c.name}
            />
          ))}
        </div>
        <span className="pc-name">
          {current.name}
        </span>
      </div>
    </div>
  );
}
