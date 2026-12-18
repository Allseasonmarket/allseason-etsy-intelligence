# Ardent — Valentine's gift store

A fast, animated storefront for Valentine's and couples gifts, sold by dropshipping and paid through Stripe Checkout.

- `index.html`, `styles.css`, `app.js`: the storefront (particle-heart hero, filters, bag drawer, delivery-deadline banner)
- `data/products.json`: the catalog. Edit names, prices (in cents), and add `"image": "assets/your-photo.jpg"` to replace the line art with real photos
- `api/checkout.js`: serverless function that creates a Stripe Checkout session. Prices are read on the server, so nobody can change them in the browser
- `success.html`, `policies.html`: order confirmation and store policies (draft, review before launch)
- `SOURCING.md`: what to order from suppliers, target costs and margins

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
npx vercel dev
```
