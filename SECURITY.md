# Security

- The Stripe secret key lives only in the hosting provider's environment variables (`STRIPE_SECRET_KEY`). It must never be committed, pasted into code, issues or chats.
- Prices are read on the server from `data/products.json`; the browser only sends product ids and quantities.
- Card data is handled entirely by Stripe Checkout and never touches this site.

To report a problem, email the store owner instead of opening a public issue.
