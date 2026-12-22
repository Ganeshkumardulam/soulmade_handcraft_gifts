import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { CATEGORIES, PRODUCTS, categoryById } from '../data/catalog';
import { waLink, productMessage } from '../lib/whatsapp';
import { scrollToId } from '../lib/scroll';
import TiltCard from './TiltCard';
import { ArrowIcon, IllustrationImg, PlaceholderArt, ProductImg, SectionHeading, WhatsAppIcon } from './ui';

const ease = [0.22, 1, 0.36, 1];

export default function Creations({ filter, onFilterChange, onOpen, onCustomize }) {
  const list = filter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter);
  const activeCat = categoryById[filter];

  return (
    <section id="creations" className="section creations">
      <div className="container">
        <SectionHeading
          eyebrow="Featured Creations"
          lines={[<>Made by Hand.</>, <em className="accent">Filled with Heart.</em>]}
          intro="Every piece below was made by hand. Open any creation to see it up close, then ask about it or make it your own."
        />

        <LayoutGroup>
          <div className="filters" role="tablist" aria-label="Filter creations by category">
            {[{ id: 'all', name: 'All Creations' }, ...CATEGORIES].map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={filter === c.id}
                className={`filter ${filter === c.id ? 'is-active' : ''}`}
                onClick={() => onFilterChange(c.id)}
              >
                {filter === c.id && <motion.span layoutId="filter-pill" className="filter-pill" transition={{ duration: 0.5, ease }} />}
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>

        <AnimatePresence mode="wait">
          {list.length === 0 ? (
            <motion.div
              key={`empty-${filter}`}
              className="empty-state"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5, ease }}
            >
              <div className="empty-art">
                {activeCat?.illustration ? (
                  <IllustrationImg slug={activeCat.illustration} alt={`${activeCat.name} gift ideas`} label="Illustration · photos coming soon" />
                ) : (
                  <PlaceholderArt kind={activeCat?.placeholder ?? 'resin'} label="Being photographed" />
                )}
              </div>
              <div className="empty-copy">
                <p className="eyebrow">{activeCat?.name}</p>
                <h3>Something beautiful is on its way.</h3>
                <p>
                  Photos of our {activeCat?.name.toLowerCase()} pieces are coming soon. In the meantime, we’d love to
                  create one just for you: {activeCat?.items.join(', ').toLowerCase()}.
                </p>
                <div className="empty-actions">
                  <button className="btn btn-primary" onClick={() => scrollToId('custom')}>
                    Request a Custom {activeCat?.name} Piece <ArrowIcon />
                  </button>
                  <button className="btn btn-ghost" onClick={() => onFilterChange('all')}>
                    See All Creations
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`grid-${filter}`}
              className="product-grid"
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
              variants={{ show: { transition: { staggerChildren: 0.07 } } }}
            >
              {list.map((p, i) => (
                <motion.article
                  key={p.id}
                  className={`product-card layout-${filter === 'all' ? p.layout : 'regular'}`}
                  variants={{
                    hidden: { opacity: 0, y: 40 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
                  }}
                >
                  <TiltCard className="product-media-wrap" max={5}>
                    <button className="product-media" onClick={() => onOpen(p.id)} aria-label={`View details: ${p.name}`}>
                      <ProductImg slug={p.images[0]} alt={p.alt} sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 32vw" />
                      <span className="product-view">
                        View details <ArrowIcon />
                      </span>
                    </button>
                  </TiltCard>
                  <div className="product-info">
                    <p className="product-cat">{categoryById[p.category].name}</p>
                    <h3>
                      <button className="link-reset" onClick={() => onOpen(p.id)}>
                        {p.name}
                      </button>
                    </h3>
                    <p className="product-short">{p.short}</p>
                    <div className="product-actions">
                      <button className="btn btn-primary btn-sm" onClick={() => onCustomize(p)}>
                        Customized Order
                      </button>
                      <a
                        className="btn-icon"
                        href={waLink(productMessage(p.name))}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Ask about ${p.name} on WhatsApp`}
                        title="Ask on WhatsApp"
                      >
                        <WhatsAppIcon size={18} />
                      </a>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
