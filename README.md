# Soulmade Handcrafted Gifts

Website for a handmade gifting studio: React + Vite, Framer Motion, GSAP ScrollTrigger and React Three Fiber.

## Run

```bash
npm install
npm run dev      # local development
npm run build    # production build → dist/
npm run preview  # preview the production build
```

## Update business details

All contact settings live in **`src/config/site.js`**:

| Setting | Status |
| --- | --- |
| `whatsappNumber` | `919052911475` (set) |
| `instagramUrl`, `instagramHandle` | placeholder: replace |
| `email` | placeholder: replace |
| `location` | optional, hidden when empty |

## Photos & logo

Image pipeline (run in this order when photos change):

```bash
npm run retouch        # studio backdrop + privacy edits → assets-source/retouched/
npm run images         # web-ready WebP sizes → public/images/
npm run illustrations  # Resin / Mould category illustrations → public/images/illustrations/
```

- `retouch` removes home backgrounds locally (no upload), places pieces on a warm studio backdrop,
  and covers photographs of people inside the photo-frame products with a "your photo here" illustration.
  Per-photo settings (frame corners, card outlines) live at the top of `scripts/retouch.mjs`.
- The Resin Art and Mould Art images are **illustrations**, labelled as such on the site, not product photos.
  Replace them with real photos when available (set `cover` on the category in `src/data/catalog.js`).

- Untouched originals: `assets-source/originals/` (logo, product photos, original zip).
- Web-ready images are generated into `public/images/` by `npm run images`
  (gentle exposure/contrast/sharpness fixes plus responsive WebP sizes; designs and colours unchanged).
- **New logo:** replace `assets-source/originals/logo-original.jpeg` (or `.png`) and run `npm run images`.
- **New product:** add its photo to `assets-source/originals/products/`, run `npm run images`,
  then add an entry to `PRODUCTS` in `src/data/catalog.js`.
- Resin Art and Mould Art show placeholder artwork until real photos are added
  (set `cover` on the category in `src/data/catalog.js`).
