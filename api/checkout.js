// Vercel serverless function: creates a Stripe Checkout Session from the cart.
// Prices are always read from data/products.json on the server, never from the browser.
const Stripe = require('stripe');
const products = require('../data/products.json');

const FREE_SHIPPING_MIN = 5000; // cents
const STANDARD_SHIPPING = 595; // cents
const MAX_QTY = 10;

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST.' });
  }
  if (!process.env.STRIPE_SECRET_KEY) {
    return res.status(503).json({ error: 'Checkout is not connected yet. Add STRIPE_SECRET_KEY in your hosting settings.' });
  }

  const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const items = Array.isArray(body.items) ? body.items : [];
  const note = typeof body.note === 'string' ? body.note.slice(0, 450) : '';

  const lineItems = [];
  let subtotal = 0;
  for (const item of items) {
    const product = products.find((p) => p.id === item.id);
    const qty = Math.floor(Number(item.qty));
    if (!product || !(qty >= 1 && qty <= MAX_QTY)) {
      return res.status(400).json({ error: 'Your bag has an item we could not find. Refresh the page and try again.' });
    }
    subtotal += product.price * qty;
    lineItems.push({
      quantity: qty,
      price_data: {
        currency: 'usd',
        unit_amount: product.price,
        product_data: { name: product.name, description: product.blurb, metadata: { sku: product.id } },
      },
    });
  }
  if (!lineItems.length) return res.status(400).json({ error: 'Your bag is empty.' });

  const origin = req.headers.origin || `https://${req.headers.host}`;
  const shippingAmount = subtotal >= FREE_SHIPPING_MIN ? 0 : STANDARD_SHIPPING;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      shipping_address_collection: { allowed_countries: ['US'] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            display_name: shippingAmount ? 'Standard shipping' : 'Free standard shipping',
            fixed_amount: { amount: shippingAmount, currency: 'usd' },
            delivery_estimate: {
              minimum: { unit: 'business_day', value: 7 },
              maximum: { unit: 'business_day', value: 12 },
            },
          },
        },
      ],
      phone_number_collection: { enabled: true },
      custom_fields: [
        {
          key: 'personalization',
          label: { type: 'custom', custom: 'Personalization, sizes or gift note' },
          type: 'text',
          optional: true,
        },
      ],
      metadata: { gift_note: note },
      allow_promotion_codes: true,
      success_url: `${origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/#shop`,
    });
    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('Stripe error', err.message);
    return res.status(500).json({ error: 'Payment page could not open. Try again in a moment.' });
  }
};
