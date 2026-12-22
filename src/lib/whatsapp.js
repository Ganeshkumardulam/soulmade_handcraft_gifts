import { SITE, isWhatsAppConfigured } from '../config/site';

if (!isWhatsAppConfigured && import.meta.env.DEV) {
  console.warn('[Soulmade] WhatsApp number is still a placeholder. Set SITE.whatsappNumber in src/config/site.js');
}

/** Builds a wa.me link that works on desktop (WhatsApp Web / app) and mobile. */
export function waLink(message) {
  const text = encodeURIComponent(message);
  return isWhatsAppConfigured
    ? `https://wa.me/${SITE.whatsappNumber}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

export const generalMessage = () =>
  `Hello! I visited the ${SITE.name} website and would love to know more about your handmade gifts.`;

export const productMessage = (productName) =>
  `Hello! I visited your handmade gifts website. I am interested in ${productName}. Could you please share more details?`;

export function customOrderMessage({ name, category, occasion, details, reference }) {
  const lines = [
    `Hello ${SITE.shortName}! I visited your handmade gifts website and would like to request a custom creation.`,
    '',
    `*Name:* ${name}`,
    `*Category:* ${category}`,
    `*Occasion:* ${occasion}`,
  ];
  if (reference) lines.push(`*Inspired by:* ${reference}`);
  lines.push('', '*My idea:*', details, '', 'Looking forward to hearing from you!');
  return lines.join('\n');
}
