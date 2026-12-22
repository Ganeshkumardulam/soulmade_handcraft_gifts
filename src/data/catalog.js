/**
 * Catalogue of real handmade pieces photographed by the artist.
 * Images live in public/images/products/ as <slug>-sm.webp / <slug>-lg.webp
 * (generated from assets-source/originals/products by `npm run images`).
 *
 * Slugs starting with scene- are styled set photographs built around the real
 * product cut-outs by `npm run scenes` (the products themselves are unaltered).
 *
 * To add a product: drop the original photo into assets-source/originals/products,
 * run `npm run images`, then add an entry below. Products made in several colourways
 * also list `colours` (card photo `slug`, matching modal `photo`, two swatch colours):
 * their cards become a swipeable colour carousel. No prices are shown on purpose.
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
    id: 'heart-flower-pot',
    name: 'Pearl Heart Flower Pot',
    category: 'pipe-cleaner-flowers',
    images: [
      'scene-pot-yellow',
      'pot-collection',
      'pot-yellow',
      'pot-pink',
      'pot-lavender',
      'pot-white',
      'pot-blue',
      'pot-peach',
    ],
    colours: [
      { id: 'yellow', name: 'Yellow & maroon', slug: 'scene-pot-yellow', photo: 'pot-yellow', swatch: ['#F7C531', '#8E1F32'] },
      { id: 'pink', name: 'Pink & magenta', slug: 'scene-pot-pink', photo: 'pot-pink', swatch: ['#F6B8CF', '#B0245E'] },
      { id: 'lavender', name: 'Lavender & purple', slug: 'scene-pot-lavender', photo: 'pot-lavender', swatch: ['#CDBEF2', '#6A3FC0'] },
      { id: 'white', name: 'White & red', slug: 'scene-pot-white', photo: 'pot-white', swatch: ['#FFFDF7', '#D11F2D'] },
      { id: 'blue', name: 'Sky blue & navy', slug: 'scene-pot-blue', photo: 'pot-blue', swatch: ['#B5DAF5', '#2147A8'] },
      { id: 'peach', name: 'Peach & orange', slug: 'scene-pot-peach', photo: 'pot-peach', swatch: ['#FBD6BD', '#E0643A'] },
    ],
    alt: 'Handmade pots of two-tone pipe cleaner flowers in a ribbed beige pot with a matching heart and pearl, in yellow and maroon, pink, lavender, white and red, blue and peach',
    short: 'Two-tone blooms in a hand-ribbed pot with a pearl-set heart, in six colourways.',
    description:
      'A cheerful little bouquet of two-tone flowers, every petal looped and shaped by hand. It sits in a ribbed beige pot finished with a braided rim and a matching heart set with a single pearl. Shown here in six colourways: sunshine yellow & maroon, pink & magenta, lavender & purple, white & red, sky blue & navy, and peach & orange.',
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
    images: ['bunny-pot-blue', 'bunny-pot-collection', 'bunny-pot-pink', 'bunny-pot-lavender', 'bunny-pot-brown', 'bunny-pot-red', 'bunny-pot-mint'],
    colours: [
      { id: 'blue', name: 'Royal blue', slug: 'bunny-pot-blue', photo: 'bunny-pot-blue', swatch: ['#2337D6', '#A9D8F2'] },
      { id: 'pink', name: 'Pink & cream', slug: 'bunny-pot-pink', photo: 'bunny-pot-pink', swatch: ['#EE93B8', '#F5ECD6'] },
      { id: 'lavender', name: 'Lavender', slug: 'bunny-pot-lavender', photo: 'bunny-pot-lavender', swatch: ['#9B7FE0', '#D9CCF5'] },
      { id: 'brown', name: 'Cocoa brown', slug: 'bunny-pot-brown', photo: 'bunny-pot-brown', swatch: ['#9A6B4A', '#F3EBDD'] },
      { id: 'red', name: 'Red', slug: 'bunny-pot-red', photo: 'bunny-pot-red', swatch: ['#D42030', '#F3EBDD'] },
      { id: 'mint', name: 'Mint green', slug: 'bunny-pot-mint', photo: 'bunny-pot-mint', swatch: ['#3FAE8A', '#BFEBDD'] },
    ],
    alt: 'Bunny-shaped pipe cleaner blossoms with soft ears above the word hello, in a ribbed pot with a heart, shown in royal blue on a sky-blue pot',
    short: 'Bunny blossoms with soft ears and a sweet “hello”, in six cheerful colourways.',
    description:
      'Playful blossoms shaped like little bunnies, with soft inner ears and tiny bead eyes, rise above a hand-lettered “hello”. The ribbed pot has a scalloped rim and a little heart on the front. Shown in royal blue on a sky-blue pot, pink with cream ears on a blush pot, lavender on a lilac pot, cocoa brown on a cream pot, red on a cream pot, and mint green on a mint pot.',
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
    id: 'best-wishes-lily-stem',
    name: 'Best Wishes Lily Stem',
    category: 'pipe-cleaner-flowers',
    images: [
      'lily-stem-red',
      'lily-collection',
      'lily-stem-blue',
      'lily-stem-pink',
      'lily-stem-white',
      'lily-stem-yellow',
      'lily-stem-orange',
      'lily-collection-stems',
    ],
    colours: [
      { id: 'red', name: 'Red', slug: 'lily-stem-red', photo: 'lily-stem-red', swatch: ['#F0505A', '#B0101E'] },
      { id: 'blue', name: 'Royal blue', slug: 'lily-stem-blue', photo: 'lily-stem-blue', swatch: ['#6E7BFF', '#2D36B8'] },
      { id: 'pink', name: 'Pink', slug: 'lily-stem-pink', photo: 'lily-stem-pink', swatch: ['#F9B3CF', '#E07AA4'] },
      { id: 'white', name: 'White', slug: 'lily-stem-white', photo: 'lily-stem-white', swatch: ['#FFFFFF', '#E6DFD1'] },
      { id: 'yellow', name: 'Sunshine yellow', slug: 'lily-stem-yellow', photo: 'lily-stem-yellow', swatch: ['#FFD95A', '#E8A90E'] },
      { id: 'orange', name: 'Orange', slug: 'lily-stem-orange', photo: 'lily-stem-orange', swatch: ['#FFAD7A', '#E5672E'] },
    ],
    alt: 'Handmade pipe cleaner lily with golden stamens and green leaves, tied with a pink satin bow on a lilac Best Wishes card, in red, royal blue, pink, white, yellow and orange',
    short: 'A velvety lily tied with a pink satin bow on a “Best Wishes” card, in six colours.',
    description:
      'A single lily with ribbed, velvety petals, delicate golden stamens and long green leaves, tied with a pink satin ribbon and presented on a lilac “Best Wishes” card. Shown here in six colours: royal blue, red, pink, white, sunshine yellow and orange. A bloom that stays bright forever.',
    customize: ['Choose the lily colour', 'Ribbon colour of your choice', 'Make a bunch of mixed stems'],
    occasions: ['Best wishes', 'Congratulations', 'Teacher’s gift'],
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
    id: 'butterfly-keychain',
    name: 'Butterfly Keychain',
    category: 'handmade-crafts',
    images: [
      'scene-butterfly-pink',
      'butterfly-collection',
      'butterfly-pink',
      'butterfly-lavender',
      'butterfly-sky',
      'butterfly-yellow',
      'butterfly-mint',
      'butterfly-red',
      'scene-keychain-gift',
    ],
    colours: [
      { id: 'pink', name: 'Pink & royal blue', slug: 'scene-butterfly-pink', photo: 'butterfly-pink', swatch: ['#F07BB6', '#2730A6'] },
      { id: 'lavender', name: 'Lavender & purple', slug: 'scene-butterfly-lavender', photo: 'butterfly-lavender', swatch: ['#C9B3F2', '#6B35B8'] },
      { id: 'sky', name: 'Sky blue & navy', slug: 'scene-butterfly-sky', photo: 'butterfly-sky', swatch: ['#A9D4F5', '#1F3F9E'] },
      { id: 'yellow', name: 'Yellow & orange', slug: 'scene-butterfly-yellow', photo: 'butterfly-yellow', swatch: ['#F6D33C', '#EE7A22'] },
      { id: 'mint', name: 'Mint & green', slug: 'scene-butterfly-mint', photo: 'butterfly-mint', swatch: ['#9FE3C9', '#127A4A'] },
      { id: 'red', name: 'Cream & red', slug: 'scene-butterfly-red', photo: 'butterfly-red', swatch: ['#F5EEDF', '#CC1C2A'] },
    ],
    alt: 'Two-tone pipe cleaner butterfly keychains with a pearl at the centre, in pink and royal blue, lavender and purple, sky blue and navy, yellow and orange, mint and green, cream and red',
    short: 'A fluffy two-tone butterfly with a pearl heart, on a keyring, in six colourways.',
    description:
      'A soft, fluffy butterfly shaped from two shades of pipe cleaner, with curled antennae and a pearl at its centre, on a sturdy keyring. Shown here in six colourways: pink & royal blue, lavender & purple, sky blue & navy, yellow & orange, mint & green, and cream & red. A sweet little everyday companion.',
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
    colours: [
      { id: 'sky', name: 'Sky blue & pink', slug: 'owl-keychain-sky', photo: 'owl-keychain-sky', swatch: ['#9BD8F5', '#F7A8CB'] },
      { id: 'lavender', name: 'Lavender', slug: 'owl-keychain-lavender', photo: 'owl-keychain-lavender', swatch: ['#C6B1F0', '#8F70D6'] },
      { id: 'mint', name: 'Mint & peach', slug: 'owl-keychain-mint', photo: 'owl-keychain-mint', swatch: ['#9FE0C8', '#FBC3A0'] },
      { id: 'pink', name: 'Pink', slug: 'owl-keychain-pink', photo: 'owl-keychain-pink', swatch: ['#F7A8CB', '#D9649B'] },
      { id: 'yellow', name: 'Sunshine yellow', slug: 'owl-keychain-yellow', photo: 'owl-keychain-yellow', swatch: ['#FBE07A', '#E0B42A'] },
      { id: 'brown', name: 'Cocoa brown', slug: 'owl-keychain-brown', photo: 'owl-keychain-brown', swatch: ['#C9997A', '#8A5A3C'] },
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
  { slug: 'scene-pot-pink', product: 'heart-flower-pot' },
  { slug: 'name-photo-stand', product: 'personalised-name-photo-stand' },
  { slug: 'owl-keychain-collection', product: 'little-owl-keychain' },
  { slug: 'lily-stem-blue', product: 'best-wishes-lily-stem' },
  { slug: 'bunny-pot-pink', product: 'hello-bunny-blossom-pot' },
  { slug: 'family-photo-frame', product: 'family-triple-photo-frame' },
  { slug: 'scene-keychain-gift', product: 'butterfly-keychain' },
  { slug: 'lily-stem-red', product: 'best-wishes-lily-stem' },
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
