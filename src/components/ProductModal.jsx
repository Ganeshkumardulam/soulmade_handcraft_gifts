import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { categoryById } from '../data/catalog';
import { waLink, productMessage } from '../lib/whatsapp';
import { ProductImg, SparkleIcon, WhatsAppIcon } from './ui';

const ease = [0.22, 1, 0.36, 1];

export default function ProductModal({ product, colour, onClose, onCustomize }) {
  return (
    <AnimatePresence>
      {product && <Dialog key={product.id} product={product} colour={colour} onClose={onClose} onCustomize={onCustomize} />}
    </AnimatePresence>
  );
}

function Dialog({ product, colour, onClose, onCustomize }) {
  // open on the colourway the visitor was looking at
  const [active, setActive] = useState(() =>
    Math.max(0, colour ? product.images.findIndex((s) => s === colour.slug || s === colour.photo) : 0),
  );
  const closeRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    const prevFocus = document.activeElement;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${scrollbar}px`;
    closeRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  const cat = categoryById[product.category];

  return (
    <motion.div
      className="modal-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="modal-backdrop" onClick={onClose} />
      <motion.div
        ref={panelRef}
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        initial={{ opacity: 0, y: 50, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.98 }}
        transition={{ duration: 0.55, ease }}
      >
        <button ref={closeRef} className="modal-close" onClick={onClose} aria-label="Close details">
          <span />
          <span />
        </button>

        <div className="modal-gallery">
          <div className="modal-main-img">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease }}
                className="modal-img-inner"
              >
                <ProductImg slug={product.images[active]} alt={product.alt} sizes="(max-width: 900px) 92vw, 50vw" priority />
              </motion.div>
            </AnimatePresence>
          </div>
          {product.images.length > 1 && (
            <div className="modal-thumbs" role="group" aria-label="More photos">
              {product.images.map((slug, i) => (
                <button
                  key={slug}
                  className={`modal-thumb ${i === active ? 'is-active' : ''}`}
                  onClick={() => setActive(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={i === active}
                >
                  <img src={`/images/products/${slug}-sm.webp`} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="modal-content">
          <p className="eyebrow">
            <SparkleIcon size={10} /> {cat.name}
          </p>
          <h2 id="modal-title" className="display-3">
            {product.name}
          </h2>
          <p className="modal-desc">{product.description}</p>

          <div className="modal-block">
            <h3>Make it yours</h3>
            <ul className="check-list">
              {product.customize.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>

          <div className="modal-block">
            <h3>Lovely for</h3>
            <div className="chips">
              {product.occasions.map((o) => (
                <span key={o} className="chip">
                  {o}
                </span>
              ))}
            </div>
          </div>

          <p className="modal-note">
            Every piece is made by hand, so colours and little details may vary slightly. That’s the charm of
            handmade. Message us for details and availability.
          </p>

          <div className="modal-actions">
            <a className="btn btn-wa" href={waLink(productMessage(product.name))} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> Enquire on WhatsApp
            </a>
            <button className="btn btn-ghost" onClick={() => onCustomize(product)}>
              Customize This Gift
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
