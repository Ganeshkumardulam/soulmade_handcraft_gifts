import { SITE } from '../config/site';
import { CATEGORIES } from '../data/catalog';
import { waLink, generalMessage } from '../lib/whatsapp';
import { FadeUp, InstagramIcon, RevealLines, WhatsAppIcon } from './ui';

const QUICK = [
  { href: '#home', label: 'Home' },
  { href: '#creations', label: 'Our Creations' },
  { href: '#categories', label: 'Categories' },
  { href: '#about', label: 'About Us' },
  { href: '#custom', label: 'Custom Orders' },
  { href: '#gallery', label: 'Gallery' },
];

export default function Footer({ onExplore }) {
  const year = new Date().getFullYear();
  return (
    <footer id="contact" className="footer">
      <div className="container">
        <div className="footer-cta">
          <RevealLines
            as="p"
            className="display-2 footer-closing"
            lines={[<>Made with love.</>, <em className="accent">Gifted with happiness.</em>]}
          />
          <FadeUp className="footer-cta-actions">
            <a className="btn btn-wa" href={waLink(generalMessage())} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
            <a className="btn btn-ghost-light" href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer">
              <InstagramIcon /> Instagram
            </a>
          </FadeUp>
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <img className="footer-logo" src={SITE.logo.full} alt={`${SITE.name} logo`} width="140" height="140" loading="lazy" />
            <p>{SITE.description}</p>
          </div>

          <nav aria-label="Footer">
            <h3>Explore</h3>
            <ul>
              {QUICK.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3>Categories</h3>
            <ul>
              {CATEGORIES.map((c) => (
                <li key={c.id}>
                  <button className="link-reset" onClick={() => onExplore(c.id)}>
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3>Get in Touch</h3>
            <ul className="footer-contact">
              <li>
                <a href={waLink(generalMessage())} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon size={16} /> Chat on WhatsApp
                </a>
              </li>
              <li>
                <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer">
                  <InstagramIcon size={16} /> {SITE.instagramHandle}
                </a>
              </li>
              {SITE.email && (
                <li>
                  <a href={`mailto:${SITE.email}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="3" />
                      <path d="m4 7 8 6 8-6" />
                    </svg>
                    {SITE.email}
                  </a>
                </li>
              )}
              {SITE.location && <li>{SITE.location}</li>}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {year} {SITE.name}. All rights reserved.
          </p>
          <p className="footer-heart">Every piece handmade with ♡</p>
        </div>
      </div>
    </footer>
  );
}
