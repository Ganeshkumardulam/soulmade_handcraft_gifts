import { CATEGORIES, PRODUCTS } from '../data/catalog';
import TiltCard from './TiltCard';
import { ArrowIcon, FadeUp, IllustrationImg, PlaceholderArt, ProductImg, SectionHeading } from './ui';

const AREAS = ['cat-a', 'cat-b', 'cat-c', 'cat-d'];

export default function Categories({ onExplore }) {
  return (
    <section id="categories" className="section categories">
      <div className="container">
        <SectionHeading
          eyebrow="Our Categories"
          lines={[<>Explore Our Little World</>, <>of <em>Creativity</em></>]}
          intro="Four handmade worlds, one loving pair of hands. Tap a collection to see what’s been made so far, or dream up something new."
        />

        <div className="cat-grid">
          {CATEGORIES.map((cat, i) => {
            const count = PRODUCTS.filter((p) => p.category === cat.id).length;
            return (
              <FadeUp key={cat.id} className={`cat-cell ${AREAS[i]}`} delay={i * 0.08}>
                <TiltCard className="cat-card">
                  <button className="cat-card-btn" onClick={() => onExplore(cat.id)} aria-label={`Explore ${cat.name} collection`}>
                    <div className="cat-media">
                      {cat.cover ? (
                        <ProductImg slug={cat.cover} alt={`${cat.name}: handmade example`} sizes="(max-width: 820px) 92vw, 45vw" />
                      ) : cat.illustration ? (
                        <IllustrationImg slug={cat.illustration} alt={`${cat.name} gift ideas`} sizes="(max-width: 820px) 92vw, 45vw" />
                      ) : (
                        <PlaceholderArt kind={cat.placeholder} />
                      )}
                    </div>
                    <div className="cat-body">
                      <span className="cat-index">Collection</span>
                      <h3>{cat.name}</h3>
                      <p className="cat-tagline">{cat.tagline}</p>
                      <p className="cat-desc">{cat.description}</p>
                      <ul className="cat-items">
                        {cat.items.slice(0, 4).map((it) => (
                          <li key={it}>{it}</li>
                        ))}
                      </ul>
                      <span className="cat-cta">
                        {count > 0 ? `Explore Collection · ${count}` : 'Explore & Request'} <ArrowIcon />
                      </span>
                    </div>
                  </button>
                </TiltCard>
              </FadeUp>
            );
          })}
        </div>
      </div>
    </section>
  );
}
