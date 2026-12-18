// Run with: npm test
const test = require('node:test');
const assert = require('node:assert');
const handler = require('../api/checkout.js');
const products = require('../data/products.json');

function call(body, method = 'POST') {
  return new Promise((resolve) => {
    const res = {
      code: 200,
      setHeader() {},
      status(c) { this.code = c; return this; },
      json(payload) { resolve({ code: this.code, payload }); },
    };
    handler({ method, headers: { host: 'localhost' }, body }, res);
  });
}

test('rejects non-POST requests', async () => {
  assert.equal((await call({}, 'GET')).code, 405);
});

test('says checkout is not connected without a Stripe key', async () => {
  delete process.env.STRIPE_SECRET_KEY;
  assert.equal((await call({ items: [{ id: products[0].id, qty: 1 }] })).code, 503);
});

test('rejects unknown products, bad quantities and empty bags', async () => {
  process.env.STRIPE_SECRET_KEY = 'sk_test_placeholder';
  assert.equal((await call({ items: [{ id: 'not-a-product', qty: 1 }] })).code, 400);
  assert.equal((await call({ items: [{ id: products[0].id, qty: 0 }] })).code, 400);
  assert.equal((await call({ items: [{ id: products[0].id, qty: 99 }] })).code, 400);
  assert.equal((await call({ items: [] })).code, 400);
});

test('every product has the fields the store needs', () => {
  const ids = new Set();
  for (const p of products) {
    assert.ok(p.id && p.name && p.blurb && p.art && p.tint, `incomplete product ${p.id}`);
    assert.ok(Number.isInteger(p.price) && p.price >= 50, `bad price on ${p.id}`);
    assert.ok(Array.isArray(p.for) && p.for.length, `no audience on ${p.id}`);
    assert.ok(!ids.has(p.id), `duplicate id ${p.id}`);
    ids.add(p.id);
  }
});
