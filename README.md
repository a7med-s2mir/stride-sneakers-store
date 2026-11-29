# Stride (demo store)

A polished e-commerce storefront built by **Ahmad Samir**: running, street and training shoes with a full cart and checkout flow.

![Screenshot](screenshot.svg)

> Demo / personal project. Products, prices and reviews are made up. Nothing is sold and **no real payment is taken** (checkout asks no card details).

**Live:** https://a7med-s2mir.github.io/stride-sneakers-store/

## Features
- Product grid with category filter, search, sorting, quick view and animated cards.
- Cart drawer with quantities, promo code `DEMO10` (10% off) and delivery rules (free over 1500 EGP).
- Checkout form with validation (Egyptian mobile number format), pay-on-delivery or card demo, order confirmation with animation.
- Cart saved in `localStorage`. Responsive.

## Code
`cart.js` has the pure cart, promo, delivery and checkout rules (10 tests in `cart.test.js`, run `node --test`). `data.js` is the catalogue and theme, `app.js` the interface (DOM built with `createElement`).
