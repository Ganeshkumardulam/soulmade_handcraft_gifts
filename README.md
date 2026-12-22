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

## 3D & animation

- **Hero:** floating resin hearts, gems, a gold ring and a flower (`src/components/HeroScene.jsx`), placed relative to
  the visible area so they stay in frame on phones.
- **The Making** (`src/components/Making.jsx` + `MakingScene.jsx`): a scroll-driven 3D illustration. A pipe-cleaner flower
  twists into shape, resin is poured into a heart mould with flowers set inside, then the heart is released, polished
  and fitted with a keyring. Phones get a single-screen layout with tap-to-jump steps, a lighter resin material and capped
  pixel density. The 3D code loads only when the section is near, and pauses off-screen.
- **Reduced motion:** the scene becomes a still picture that changes only when a step is tapped. Without WebGL a photo is shown.

## Photos & logo

Image pipeline (run in this order when photos change):

```bash
npm run retouch        # studio backdrop + privacy edits → assets-source/retouched/
npm run images         # web-ready WebP sizes → public/images/
npm run illustrations  # Resin / Mould category illustrations → public/images/illustrations/
npm run scenes         # premium styled sets around the real cut-outs → public/images/products/scene-*
```

- `retouch` removes home backgrounds locally (no upload), places pieces on a warm studio backdrop,
  and covers photographs of people inside the photo-frame products with a "your photo here" illustration.
  Per-photo settings (frame corners, card outlines) live at the top of `scripts/retouch.mjs`.
- `scenes` places the real product cut-outs (`assets-source/cutouts/`, written by `retouch`) on designed sets:
  pedestals, arches, a gift box, petals and soft light. Only the set is designed; the products are not redrawn.
  Scenes are used first in the product galleries, the hero, the Pipe Cleaner Flowers cover and the gallery.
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
