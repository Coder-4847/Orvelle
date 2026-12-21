# Maison Orvelle

A front-end template for a luxury perfume house, priced in AED. Plain HTML, CSS and vanilla JavaScript: no framework, no build step. The cart and checkout flow are real; the payment is a demonstration only and nothing is charged.

## How it works

| File | Job |
|---|---|
| `css/style.css` | All styling. Colours, spacing and type are CSS variables at the top. |
| `js/data.js` | The whole catalogue: ranges, scents, prices, rare editions. Edit here to change products. |
| `js/media.js` | Product photography helpers: `productImage(p)` returns a responsive `<img>` for any piece. |
| `js/cart.js` | Cart, wishlist, promo code and totals, saved in `localStorage`. |
| `js/layout.js` | Writes the shared header, menu, bag drawer and footer into every page; intro curtain, page transitions, custom cursor. |
| `js/main.js` | Page behaviour (home, shop, collection, product, cart, checkout) and the motion system: scroll reveals, image unveils, split-line headings, scroll-lit words, parallax, counters. |
| `img/` | Photography. `img/p/<id>.webp` (864×1152) and `<id>-sm.webp` (432×576) per product; `hero.webp` and `hero-portrait.webp`. |

Each page sets `data-page` on `<body>`, and `main.js` runs the matching function. All paths are relative, so the site works from a sub-folder such as `https://USER.github.io/REPO/`.

Prices are never stored in the cart: only the product id, size and quantity are saved, and prices are looked up from `data.js` each time.

## Promo code and delivery

`ORVELLE10` takes 10% off. Delivery is free over AED 500, otherwise AED 35. Prices include 5% VAT.

## Run locally

Open `index.html` through any static server, for example `python3 -m http.server`.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which publishes the site with GitHub Pages (Settings, Pages, Source: GitHub Actions).

## Status

All three phases are complete (build, completeness, polish): every page, a full purchase flow (bag, three-step checkout, confirmation), the discovery builder, collector editions, wishlist (`shop.html?wishlist=1`) and a branded 404. Card details are validated for format only and never stored.

## Accessibility and motion

- Keyboard: skip link, visible focus rings, focus moves into the bag drawer and menu, Escape closes them, and the page behind becomes inert while either is open.
- `prefers-reduced-motion` turns off the intro, page curtains, reveals, parallax, the marquee and the custom cursor.
- Product photographs carry descriptive alt text; decorative copies use empty alt text.

## Photography

All product photographs were generated with the Z-Image Turbo model on Hugging Face, in two consistent studio setups: daylight on travertine for the core ranges, and a dark studio on black stone for Les Éditions Rares.

Some images are stand-ins: they are real generated photographs whose liquid (and cap) colour was shifted, because the free generation quota ran out. They read well, but the bottle shape repeats another range's flacon:

| Image | Made from | Ideal subject |
|---|---|---|
| `nuit-de-cedre` | Cuir Impérial, recoloured | Slim Héritage cylinder, gunmetal collar, deep forest-green liquid |
| `sahara-blanc`, `mer-dor`, `jardin-secret`, `minuit-a-dubai` | Atelier flacons, mirrored and recoloured | A rounded refillable Voyage flacon beside a small leather trunk |
| `royal-oud-cristal`, `solstice-argent`, `coffret-atelier` | The dark hero shot, recoloured | Hand-cut crystal; frosted silver glass; four 15 ml flacons in a leather case |

To replace one, generate a 3:4 image (864×1152) and save it over `img/p/<id>.webp`, plus a 432×576 copy as `img/p/<id>-sm.webp`. Prompts that match the house style:

- Daylight: "Luxury perfume e-commerce product photograph, [bottle], filled with [colour] liquid, centered, standing on a small pale travertine plinth, seamless warm greige paper backdrop, soft diffused window light from the left, gentle natural shadow, refined minimal composition, photorealistic, medium format 100mm, no text, no label, no logo"
- Dark studio: "Luxury perfume advertising photograph, [bottle] filled with [colour] liquid, standing on a slab of dark stone, dramatic low-key chiaroscuro lighting, warm rim light, black background with subtle warm haze, photorealistic, no text, no label"
