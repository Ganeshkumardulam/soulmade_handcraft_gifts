/**
 * Catalogue of real handmade pieces photographed by the artist.
 * Images live in public/images/products/ as <slug>-sm.webp / <slug>-lg.webp
 * (generated from assets-source/originals/products by `npm run images`).
 *
 * Slugs starting with scene- are styled set photographs built around the real
 * product cut-outs by `npm run scenes` (the products themselves are unaltered).
 *
 * To add a product: drop the original photo into assets-source/originals/products,
 * run `npm run images`, then add an entry below. No prices are shown on purpose.
 */

export const productImage = (slug, size = 'lg') => `/images/products/${slug}-${size}.webp`;
/** Brand illustrations (not photos), used where real photographs aren't available yet. */
export const illustrationImage = (slug, size = 'lg') => `/images/illustrations/${slug}-${size}.webp`;

export const CATEGORIES = [
  {
    id: 'resin-art',
    name: 'Resin Art',
    tagline: 'Moments, sealed in glass-like shine',
    description:
      'Keychains, nameplates, photo frames, jewellery and keepsakes, poured and finished by hand.',
    items: ['Resin keychains', 'Photo frames', 'Nameplates', 'Jewellery & décor', 'Custom resin gifts'],
    cover: null, // no photographs supplied yet
    illustration: 'resin-art', // shown with an "Illustration" label until real photos are added
    placeholder: 'resin',
  },
  {
    id: 'pipe-cleaner-flowers',
    name: 'Pipe Cleaner Flowers',
    tagline: 'Blooms that never fade',
    description:
      'Soft, velvety lilies, roses, tulips and potted bouquets, each petal shaped and twisted by hand.',
    items: ['Roses', 'Tulips & lilies', 'Bouquets', 'Flower pots', 'Custom flower gifts'],
    cover: 'scene-floral-collection',
  },
  {
    id: 'mould-art',
    name: 'Mould Art',
    tagline: 'Little sculpted treasures',
    description: 'Decorative mould creations and personalised pieces that bring warmth to any corner of the home.',
    items: ['Mould decorations', 'Personalised mould gifts', 'Artistic home décor'],
    cover: null,
    illustration: 'mould-art',
    placeholder: 'mould',
  },
  {
    id: 'handmade-crafts',
    name: 'Handmade Crafts',
    tagline: 'Personal, playful, one of a kind',
    description:
      'Name stands, photo frames, keychains and return gifts, made for birthdays, anniversaries and weddings.',
    items: ['Birthday & anniversary gifts', 'Wedding gifts', 'Return gifts', 'Name & photo stands', 'Keychains'],
    cover: 'family-photo-frame',
  },
];

export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const PRODUCTS = [
  {
    id: 'golden-heart-flower-pot',
    name: 'Golden Heart Flower Pot',
    category: 'pipe-cleaner-flowers',
    images: ['scene-golden-pot', 'golden-heart-pot-table'],
    alt: 'Handmade pot of yellow and maroon pipe cleaner flowers in a ribbed beige pot with a maroon heart and pearl',
    short: 'Sunny yellow and deep maroon blooms in a hand-ribbed pot with a pearl-set heart.',
    description:
      'A cheerful little bouquet of sunshine-yellow and deep maroon flowers, every petal looped and shaped by hand. It sits in a ribbed beige pot finished with a braided rim and a maroon heart set with a single pearl.',
    customize: [
      'Pick your own flower and pot colours',
      'Swap the heart for an initial or tiny motif',
      'Make a matching set for return gifts',
    ],
    occasions: ['Birthday', 'Housewarming', 'Thank you'],
    layout: 'tall',
  },
  {
    id: 'hello-bunny-blossom-pot',
    name: '“Hello” Bunny Blossom Pot',
    category: 'pipe-cleaner-flowers',
    images: ['bunny-blossom-pot'],
    alt: 'Royal blue bunny-shaped pipe cleaner blossoms with pink ears above the word hello, in a light blue pot with a pink heart',
    short: 'Royal-blue bunny blossoms with pink ears and a sweet “hello” on a sky-blue pot.',
    description:
      'Playful royal-blue blossoms shaped like little bunnies, with soft pink ears and tiny bead eyes, rise above a hand-lettered pink “hello”. The sky-blue ribbed pot has a scalloped rim and a pink heart on the front.',
    customize: [
      'Replace “hello” with a name or short word',
      'Choose blossom and pot colours',
      'Great as a desk gift or kids’ room décor',
    ],
    occasions: ['Birthday', 'Baby shower', 'Just because'],
    layout: 'regular',
  },
  {
    id: 'personalised-name-photo-stand',
    name: 'Personalised Name & Photo Stand',
    category: 'handmade-crafts',
    images: ['name-photo-stand'],
    alt: 'Handmade pipe cleaner stand with the name Pooja in pink letters, a garden of small flowers and a photo frame (photo slot shown with an illustration)',
    short: 'A name spelt in plush letters, a little flower garden and your favourite photo.',
    description:
      'A one-of-a-kind keepsake: a name spelt out in plush pink letters outlined in yellow, a tiny garden of pearl-centred flowers, and a framed photograph, all set on a woven green base with a pink braided border.',
    customize: [
      'Any name, letters and colour theme',
      'Your own photograph in the frame',
      'Flower colours to match the occasion',
    ],
    occasions: ['Birthday', 'Anniversary', 'Personalised gift'],
    layout: 'wide',
  },
  {
    id: 'sunshine-lily-stem',
    name: 'Sunshine Lily Stem',
    category: 'pipe-cleaner-flowers',
    images: ['yellow-lily-stem'],
    alt: 'Single yellow pipe cleaner lily with stamens and green leaves tied with a pink satin bow on a Best Wishes card',
    short: 'A single buttery-yellow lily tied with a pink satin bow on a “Best Wishes” card.',
    description:
      'One soft yellow lily with ribbed velvety petals, delicate stamens and long green leaves, tied with a pink satin ribbon and presented on a “Best Wishes” gift card. A bloom that stays bright forever.',
    customize: ['Choose the lily colour', 'Ribbon colour of your choice', 'Make a bunch of mixed stems'],
    occasions: ['Congratulations', 'Teacher’s gift', 'Best wishes'],
    layout: 'tall',
  },
  {
    id: 'family-triple-photo-frame',
    name: 'Family Triple Photo Frame',
    category: 'handmade-crafts',
    images: ['family-photo-frame'],
    alt: 'Handmade triple photo frame with braided beige border, maroon family lettering, yellow flowers and two yellow bunnies (photo slots shown with illustrations)',
    short: 'Three of your favourite photos in a braided frame with flowers, bunnies and “family”.',
    description:
      'A three-photo frame wrapped in a braided beige border and decorated with pearl-centred flowers, green leaves and two little yellow bunnies, with “family” written in maroon script across the base.',
    customize: [
      'Your three favourite photographs',
      'Change the word: “love”, a surname, a date…',
      'Choose the flower and border colours',
    ],
    occasions: ['Anniversary', 'Housewarming', 'Family gift'],
    layout: 'wide',
  },
  {
    id: 'royal-blue-lily-stem',
    name: 'Royal Blue Lily Stem',
    category: 'pipe-cleaner-flowers',
    images: ['blue-lily-stem'],
    alt: 'Single royal blue pipe cleaner lily with yellow stamens and green leaves tied with a pink bow on a Best Wishes card',
    short: 'A striking royal-blue lily with golden stamens, tied with a soft pink bow.',
    description:
      'A bold royal-blue lily with golden stamens and sweeping green leaves, finished with a pink satin bow on a “Best Wishes” card. Simple, elegant and made to last.',
    customize: ['Choose the lily colour', 'Ribbon colour of your choice', 'Add a handwritten tag'],
    occasions: ['Best wishes', 'Farewell', 'Just because'],
    layout: 'regular',
  },
  {
    id: 'butterfly-keychain',
    name: 'Butterfly Keychain',
    category: 'handmade-crafts',
    images: ['scene-butterfly', 'butterfly-keychain', 'scene-keychain-gift'],
    alt: 'Pink and royal blue pipe cleaner butterfly keychain with a pearl at its centre',
    short: 'A fluffy pink and royal-blue butterfly with a pearl heart, on a keyring.',
    description:
      'A soft, fluffy butterfly shaped from pink and royal-blue pipe cleaner, with curled antennae and a pearl at its centre, on a sturdy keyring. A sweet little everyday companion.',
    customize: ['Pick your two wing colours', 'Order in sets for return gifts', 'Add a bead initial'],
    occasions: ['Return gifts', 'Friendship', 'Kids'],
    layout: 'regular',
  },
  {
    id: 'little-owl-keychain',
    name: 'Little Owl Keychain',
    category: 'handmade-crafts',
    images: [
      'owl-keychain-collection',
      'owl-keychain-sky',
      'owl-keychain-lavender',
      'owl-keychain-mint',
      'owl-keychain-pink',
      'owl-keychain-yellow',
      'owl-keychain-brown',
    ],
    alt: 'Six handmade pipe cleaner owl keychains in sky blue and pink, lavender, mint and peach, pink, yellow and brown',
    short: 'A palm-sized fluffy owl with big bead eyes and tiny feet, in six sweet colourways.',
    description:
      'A tiny round owl with big bead eyes, a little beak and feet, hanging from a silver keyring. Shown here in six colourways: sky blue & pink, lavender, mint & peach, pink, sunshine yellow and cocoa brown. Small enough for a bag, cute enough to make someone smile.',
    customize: ['Choose the owl’s colours', 'Order in sets for return gifts', 'Pair with a matching butterfly'],
    occasions: ['Return gifts', 'Kids', 'Friendship'],
    layout: 'regular',
  },
];

/** Photos used in the gallery and story collage (real products; scene-* are styled sets). */
export const GALLERY = [
  { slug: 'scene-golden-pot', product: 'golden-heart-flower-pot' },
  { slug: 'name-photo-stand', product: 'personalised-name-photo-stand' },
  { slug: 'owl-keychain-collection', product: 'little-owl-keychain' },
  { slug: 'blue-lily-stem', product: 'royal-blue-lily-stem' },
  { slug: 'bunny-blossom-pot', product: 'hello-bunny-blossom-pot' },
  { slug: 'family-photo-frame', product: 'family-triple-photo-frame' },
  { slug: 'scene-keychain-gift', product: 'butterfly-keychain' },
  { slug: 'yellow-lily-stem', product: 'sunshine-lily-stem' },
];

export const OCCASIONS = [
  'Birthday',
  'Anniversary',
  'Wedding',
  'Return gifts',
  'Baby shower',
  'Festival',
  'Housewarming',
  'Just because',
  'Other',
];
