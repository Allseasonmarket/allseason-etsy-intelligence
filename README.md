# Ardent — Valentine's gift store

A fast, animated storefront for Valentine's and couples gifts, sold by dropshipping and paid through Stripe Checkout.

![CI](../../actions/workflows/ci.yml/badge.svg)

## Project structure

```
├── index.html            Storefront
├── success.html          Order confirmation (served at /success)
├── policies.html         Shipping, returns, privacy, terms (served at /policies)
├── assets/
│   ├── css/styles.css    Design tokens and styles
│   └── js/app.js         Catalog, bag, checkout call, particle-heart hero
├── data/products.json    Catalog: prices in cents; add "image" to use a real photo
├── api/checkout.js       Serverless Stripe Checkout (server-side prices)
├── tests/                Node test runner tests (npm test)
├── docs/SOURCING.md      Supplier search terms, costs and margins
├── vercel.json           Clean URLs, security headers, caching
└── .github/workflows/    CI runs the tests on every push
```

## Launch in 4 steps

1. **Deploy**: go to vercel.com, sign in with GitHub, click "Add New Project" and import this repository. No build settings needed.
2. **Connect Stripe**: in the Stripe Dashboard open Developers > API keys and copy the **secret key**. In Vercel open Project > Settings > Environment Variables and add `STRIPE_SECRET_KEY` with that value. Redeploy.
   Start with the test key (`sk_test_...`) and pay with card `4242 4242 4242 4242`, then switch to the live key.
   Never paste the secret key into code, GitHub, or a chat.
3. **Set your details**: replace `support@example.com` in `policies.html`, check the delivery times and the order cutoff (`orderCutoff` in `app.js`) against your supplier.
4. **Add a domain**: Vercel > Project > Settings > Domains.

## Fulfilling an order

Each paid order appears in Stripe > Payments with the shipping address, phone, personalization field and gift note (in metadata). Place the matching order with your supplier (CJ Dropshipping, Zendrop, Printify…) and send the customer the tracking number.
To automate this later, connect your supplier app to a Shopify or WooCommerce backend, or add a Stripe webhook that forwards orders to the supplier API.

## Run locally

```
npm install
npm test
npx vercel dev
```
