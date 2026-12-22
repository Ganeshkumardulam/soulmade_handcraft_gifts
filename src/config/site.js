/**
 * ─────────────────────────────────────────────────────────────
 *  SITE SETTINGS: edit these values to update the whole site.
 * ─────────────────────────────────────────────────────────────
 */
export const SITE = {
  name: 'Soulmade Handcrafted Gifts',
  shortName: 'Soulmade',
  closingLine: 'Made with love. Gifted with happiness.',
  description:
    'A creative handmade gifting studio crafting resin art, pipe cleaner flowers, mould art and personalised gifts, each one made by hand, with love.',

  /**
   * WhatsApp business number: digits only, country code first, no "+" or spaces.
   * e.g. '919876543210'. It is never displayed on the page, only used for chat links.
   * While this is still the placeholder, WhatsApp buttons
   * open WhatsApp with the message ready and let the visitor pick a chat.
   */
  whatsappNumber: '919052911475',

  /** TODO (placeholder): replace with the real Instagram profile URL and handle. */
  instagramUrl: 'https://www.instagram.com/',
  instagramHandle: '@your_instagram',

  /** TODO (placeholder): replace with the real email address. Leave '' to hide. */
  email: 'hello@example.com',
  /** Optional: city / area. Leave '' to hide. */
  location: '',

  logo: {
    /** Original logo, shown untouched */
    full: '/images/logo/logo.jpg',
    /** Same artwork with the white margin trimmed, for compact spots */
    compact: '/images/logo/logo-trimmed.png',
  },
};

export const isWhatsAppConfigured = /^\d{10,15}$/.test(SITE.whatsappNumber);
export const isInstagramConfigured = /^https?:\/\//.test(SITE.instagramUrl);
