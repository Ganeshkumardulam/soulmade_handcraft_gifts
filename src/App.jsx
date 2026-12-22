import { useCallback, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Categories from './components/Categories';
import Creations from './components/Creations';
import ProductModal from './components/ProductModal';
import Making from './components/Making';
import Story from './components/Story';
import CustomOrder from './components/CustomOrder';
import Gallery from './components/Gallery';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';
import { PRODUCTS, categoryById } from './data/catalog';
import { scrollToId } from './lib/scroll';

export default function App() {
  const [filter, setFilter] = useState('all');
  const [activeProduct, setActiveProduct] = useState(null);
  const [startColour, setStartColour] = useState(null);
  const [prefill, setPrefill] = useState(null);

  const exploreCategory = useCallback((categoryId) => {
    setFilter(categoryId);
    scrollToId('creations');
  }, []);

  const openProduct = useCallback((productId, colour = null) => {
    setStartColour(colour);
    setActiveProduct(PRODUCTS.find((p) => p.id === productId) ?? null);
  }, []);

  const customizeProduct = useCallback((product) => {
    setActiveProduct(null);
    setPrefill({
      category: categoryById[product.category]?.name ?? '',
      reference: product.name,
      key: Date.now(),
    });
    // let the modal close before scrolling
    setTimeout(() => scrollToId('custom'), 60);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <Marquee />
        <Categories onExplore={exploreCategory} />
        <Creations
          filter={filter}
          onFilterChange={setFilter}
          onOpen={openProduct}
          onCustomize={customizeProduct}
        />
        <Making />
        <Story />
        <CustomOrder prefill={prefill} />
        <Gallery onOpen={openProduct} />
      </main>
      <Footer onExplore={exploreCategory} />
      <WhatsAppFloat />
      <ProductModal
        product={activeProduct}
        colour={startColour}
        onClose={() => setActiveProduct(null)}
        onCustomize={customizeProduct}
      />
    </MotionConfig>
  );
}
