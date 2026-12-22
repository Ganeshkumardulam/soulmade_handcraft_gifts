import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE } from '../config/site';
import { waLink, generalMessage } from '../lib/whatsapp';
import { WhatsAppIcon } from './ui';

const LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#creations', label: 'Our Creations' },
  { href: '#categories', label: 'Categories' },
  { href: '#about', label: 'About Us' },
  { href: '#custom', label: 'Custom Orders' },
  { href: '#contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="nav-inner container">
        <a href="#home" className="nav-logo" aria-label={`${SITE.name}, back to top`}>
          <img src={SITE.logo.compact} alt={`${SITE.name} logo`} width="56" height="56" />
          <span className="nav-wordmark">
            <span>Soulmade</span>
            <small>Handcrafted Gifts</small>
          </span>
        </a>

        <nav aria-label="Main" className="nav-links">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="nav-link">
              <span>{l.label}</span>
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <a className="btn btn-wa btn-sm" href={waLink(generalMessage())} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={17} />
            <span className="hide-sm">Enquire</span>
          </a>
          <button
            className="nav-burger"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile">
              {LINKS.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.5 }}
                >
                  <em>0{i + 1}</em> {l.label}
                </motion.a>
              ))}
            </nav>
            <a className="btn btn-wa" href={waLink(generalMessage())} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
