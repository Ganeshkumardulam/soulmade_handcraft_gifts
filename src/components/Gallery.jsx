import { motion } from 'framer-motion';
import { SITE } from '../config/site';
import { GALLERY } from '../data/catalog';
import { FadeUp, InstagramIcon, ProductImg, SectionHeading } from './ui';

export default function Gallery({ onOpen }) {
  return (
    <section id="gallery" className="section gallery">
      <div className="container">
        <SectionHeading
          eyebrow="Instagram"
          lines={[<>Little Moments of</>, <em className="accent">Handmade Magic</em>]}
          intro="A peek at the pieces that left our table with love."
        />

        <div className="gallery-grid">
          {GALLERY.map((g, i) => (
            <motion.button
              key={g.slug}
              className={`gallery-item g${i + 1}`}
              onClick={() => onOpen(g.product)}
              initial={{ opacity: 0, y: 40, rotate: i % 2 ? 2 : -2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: (i % 4) * 0.08 }}
              aria-label="View this creation"
            >
              <ProductImg slug={g.slug} alt="" sizes="(max-width: 640px) 46vw, 24vw" />
              <span className="gallery-overlay" aria-hidden="true">
                <InstagramIcon size={26} />
              </span>
            </motion.button>
          ))}
        </div>

        <FadeUp className="insta-cta">
          <a className="btn btn-primary" href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer">
            <InstagramIcon /> Follow Our Creative Journey
          </a>
          <span className="insta-handle">{SITE.instagramHandle}</span>
        </FadeUp>
      </div>
    </section>
  );
}
