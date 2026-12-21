# Maison Orvelle

A front-end template for a luxury perfume house, priced in AED. Plain HTML, CSS and vanilla JavaScript: no framework, no build step. The cart and checkout flow are real; the payment is a demonstration only and nothing is charged.

## How it works

| File | Job |
|---|---|
| `css/style.css` | All styling. Colours, spacing and type are CSS variables at the top. |
| `js/data.js` | The whole catalogue: ranges, scents, prices, rare editions. Edit here to change products. |
| `js/bottle.js` | Draws every bottle as inline SVG, recoloured per scent with CSS variables. |
| `js/cart.js` | Cart, wishlist, promo code and totals, saved in `localStorage`. |
| `js/layout.js` | Writes the shared header, menu, bag drawer and footer into every page. |
| `js/main.js` | Page behaviour (home, shop, collection, product, cart). |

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
- `prefers-reduced-motion` turns off floating, reveals and page fades.
- Bottle SVGs carry `role="img"` and a label; decorative ones are hidden from screen readers.
