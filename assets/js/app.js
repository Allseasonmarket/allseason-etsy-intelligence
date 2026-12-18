/* Ardent storefront: catalog, bag, Stripe checkout, hero animation. */
(() => {
  'use strict';

  const CONFIG = {
    valentines: '2027-02-14',
    orderCutoff: '2027-01-26', // last day to order for Valentine's delivery; match your supplier's real times
    freeShippingMin: 5000,
    checkoutEndpoint: '/api/checkout',
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const money = (cents) => '$' + (cents / 100).toFixed(cents % 100 ? 2 : 0);

  /* ---------- Product line art ---------- */
  const ART = {
    dome: '<path d="M30 86V44a20 20 0 0 1 40 0v42"/><path d="M24 86h52v6H24z"/><path d="M50 78V56"/><path d="M50 62c-6-2-9-6-8-11 5 0 8 3 8 8"/><path d="M50 56c-5 0-8-4-8-8 0-5 4-8 8-8s8 3 8 8c0 4-3 8-8 8z"/><path d="M46 48c2-2 6-2 8 0"/><circle cx="36" cy="40" r=".8"/><circle cx="63" cy="46" r=".8"/><circle cx="40" cy="64" r=".8"/><circle cx="60" cy="68" r=".8"/>',
    bear: '<circle cx="34" cy="26" r="7"/><circle cx="66" cy="26" r="7"/><circle cx="50" cy="38" r="15"/><ellipse cx="50" cy="68" rx="20" ry="20"/><circle cx="45" cy="36" r="1"/><circle cx="55" cy="36" r="1"/><path d="M47 43c2 2 4 2 6 0"/><path d="M42 62c3-3 5 0 8-2s5 2 8 0M40 72c4-2 6 1 10-1s6 1 10-1"/><path d="M30 60c-6 2-8 8-5 12M70 60c6 2 8 8 5 12"/>',
    bracelet: '<ellipse cx="38" cy="50" rx="20" ry="26"/><ellipse cx="62" cy="50" rx="20" ry="26"/><path d="M38 24c0 0-3 3 0 6s0 6 0 6"/><circle cx="18" cy="50" r="3"/><circle cx="82" cy="50" r="3"/><path d="M50 46c-2-3-6-1-4 2l4 4 4-4c2-3-2-5-4-2z"/>',
    sunmoon: '<circle cx="36" cy="50" r="12"/><path d="M36 30v-6M36 76v-6M16 50h-6M62 50h-6M22 36l-4-4M50 64l4 4M22 64l-4 4M50 36l4-4"/><path d="M74 38a14 14 0 1 0 0 24 11 11 0 0 1 0-24z"/><path d="M10 84c20-6 60-6 80 0"/>',
    necklace: '<path d="M22 14c0 30 14 46 28 52 14-6 28-22 28-52"/><path d="M50 66v4"/><path d="M50 90c-12-8-18-14-18-21a8 8 0 0 1 18-4 8 8 0 0 1 18 4c0 7-6 13-18 21z"/><circle cx="50" cy="76" r="3"/>',
    starmap: '<rect x="20" y="12" width="60" height="76" rx="1"/><circle cx="50" cy="44" r="22"/><circle cx="40" cy="36" r="1.2"/><circle cx="55" cy="32" r="1.2"/><circle cx="60" cy="46" r="1.2"/><circle cx="46" cy="52" r="1.2"/><circle cx="38" cy="48" r="1.2"/><path d="M40 36l15-4 5 14-14 6-8-4z"/><path d="M34 74h32M40 80h20"/>',
    moon: '<circle cx="50" cy="44" r="28"/><circle cx="40" cy="36" r="5"/><circle cx="60" cy="52" r="4"/><circle cx="56" cy="30" r="2.5"/><circle cx="38" cy="56" r="2"/><path d="M40 82h20M44 72v10M56 72v10"/>',
    mugs: '<path d="M14 40h26v34a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z"/><path d="M60 40h26v34a6 6 0 0 1-6 6H66a6 6 0 0 1-6-6z"/><path d="M50 66c-4-6-10-8-10-14a5 5 0 0 1 10-2"/><path d="M50 66c4-6 10-8 10-14a5 5 0 0 0-10-2"/><path d="M22 32c0-4 4-4 4-8M74 32c0-4 4-4 4-8"/>',
    hoodie: '<path d="M30 26l-14 10 6 18 8-4v40h40V50l8 4 6-18-14-10"/><path d="M30 26c4 10 12 14 20 14s16-4 20-14"/><path d="M38 66h24v12H38z"/><path d="M46 40v10M54 40v10"/><path d="M44 22l6-6 6 6"/>',
    candle: '<rect x="24" y="40" width="52" height="44" rx="3"/><path d="M24 54h52"/><path d="M50 40v-8"/><path d="M50 32c-4-4-3-10 0-14 3 4 4 10 0 14z"/><path d="M42 68c2-4 6-4 8 0 2-4 6-4 8 0 0 4-8 8-8 8s-8-4-8-8z"/>',
    socks: '<path d="M26 14h14v40l8 10c4 6-2 14-8 10L22 62c-4-3-4-8-4-12V14z"/><path d="M60 14h14v36c0 4 0 9-4 12L52 74c-6 4-12-4-8-10l8-10z" transform="translate(4 0)"/><path d="M48 66c-2-3-6-1-4 2l4 3 4-3c2-3-2-5-4-2z"/>',
    card: '<rect x="16" y="28" width="68" height="44" rx="4"/><path d="M26 44h30M26 52h24M26 60h16"/><path d="M70 58c-5-4-8-6-8-9a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 3-3 5-8 9z"/>',
  };
  const artSvg = (p) => `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[p.art] || ART.card}</svg>`;
  const artInner = (p) => (p.image ? `<img src="${p.image}" alt="${p.name}" loading="lazy">` : artSvg(p));

  /* ---------- Deadline banner ---------- */
  function renderDeadline() {
    const el = $('#deadline');
    const now = new Date();
    const cutoff = new Date(CONFIG.orderCutoff + 'T23:59:59');
    const vday = new Date(CONFIG.valentines + 'T23:59:59');
    const pretty = new Date(CONFIG.orderCutoff + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    if (now <= cutoff) {
      el.textContent = `Order by ${pretty} for delivery by Valentine's Day. Free US shipping over $50.`;
    } else if (now <= vday) {
      el.textContent = `Valentine's delivery is no longer guaranteed, but every gift still ships within 3 business days.`;
    }
  }

  /* ---------- Catalog ---------- */
  let products = [];
  const grid = $('#grid');

  function renderGrid() {
    grid.innerHTML = products.map((p) => `
      <li class="card" data-for="${p.for.join(' ')}">
        <div class="art" style="--tint:${p.tint}">
          ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
          ${artInner(p)}
        </div>
        <div class="card-body">
          <h3>${p.name}</h3>
          <p class="blurb">${p.blurb}</p>
          ${p.personalized ? '<p class="personal">Personalized at checkout</p>' : ''}
          <div class="card-row">
            <p class="price">${money(p.price)}${p.compareAt ? `<s>${money(p.compareAt)}</s>` : ''}</p>
            <button class="add" data-id="${p.id}">Add to bag</button>
          </div>
        </div>
      </li>`).join('');
    if (!reduceMotion && matchMedia('(hover: hover)').matches) attachTilt();
  }

  function attachTilt() {
    grid.querySelectorAll('.art').forEach((art) => {
      art.addEventListener('pointermove', (e) => {
        const r = art.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        art.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      art.addEventListener('pointerleave', () => { art.style.transform = ''; });
    });
  }

  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      const f = chip.dataset.filter;
      grid.querySelectorAll('.card').forEach((card) => {
        card.hidden = f !== 'all' && !card.dataset.for.split(' ').includes(f);
      });
    });
  });

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.add');
    if (!btn) return;
    addToBag(btn.dataset.id);
    btn.textContent = 'Added';
    btn.classList.add('added');
    setTimeout(() => { btn.textContent = 'Add to bag'; btn.classList.remove('added'); }, 1400);
  });

  /* ---------- Bag ---------- */
  const KEY = 'ardent-bag';
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem(KEY)) || []; } catch { bag = []; }
  const save = () => localStorage.setItem(KEY, JSON.stringify(bag));
  const find = (id) => products.find((p) => p.id === id);

  function addToBag(id) {
    const line = bag.find((l) => l.id === id);
    if (line) line.qty = Math.min(10, line.qty + 1); else bag.push({ id, qty: 1 });
    save(); renderBag();
    const count = $('#bagCount');
    count.classList.remove('bump'); void count.offsetWidth; count.classList.add('bump');
    toast(`${find(id).name} added to your bag`);
  }

  function setQty(id, qty) {
    bag = qty <= 0 ? bag.filter((l) => l.id !== id) : bag.map((l) => (l.id === id ? { ...l, qty: Math.min(10, qty) } : l));
    save(); renderBag();
  }

  function renderBag() {
    bag = bag.filter((l) => find(l.id));
    const count = bag.reduce((n, l) => n + l.qty, 0);
    const subtotal = bag.reduce((n, l) => n + find(l.id).price * l.qty, 0);
    $('#bagCount').textContent = count;
    $('#subtotal').textContent = money(subtotal);
    $('#checkoutBtn').disabled = !count;

    const left = CONFIG.freeShippingMin - subtotal;
    $('#shipMeter').textContent = left > 0 ? `Add ${money(left)} more for free shipping` : 'You get free shipping';
    $('#meterFill').style.width = Math.min(100, (subtotal / CONFIG.freeShippingMin) * 100) + '%';

    $('#bagItems').innerHTML = bag.length ? bag.map((l) => {
      const p = find(l.id);
      return `<li class="line">
        <div class="thumb art" style="--tint:${p.tint}">${artInner(p)}</div>
        <div><h3>${p.name}</h3>
          <div class="qty"><button data-q="${p.id}" data-d="-1" aria-label="Remove one ${p.name}">−</button><span>${l.qty}</span><button data-q="${p.id}" data-d="1" aria-label="Add one ${p.name}">+</button></div>
        </div>
        <p class="line-price">${money(p.price * l.qty)}</p>
      </li>`;
    }).join('') : `<li class="bag-empty"><p>Your bag is empty. Pick a gift and it will wait here for you.</p><button class="btn btn-quiet" data-close>Browse gifts</button></li>`;
  }

  $('#bagItems').addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]');
    if (q) { const l = bag.find((x) => x.id === q.dataset.q); setQty(l.id, l.qty + Number(q.dataset.d)); }
    if (e.target.closest('[data-close]')) closeBag();
  });

  const bagEl = $('#bag'), scrim = $('#scrim'), bagBtn = $('#bagBtn');
  function openBag() {
    scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('on'));
    bagEl.classList.add('open'); bagEl.setAttribute('aria-hidden', 'false');
    bagBtn.setAttribute('aria-expanded', 'true'); bagEl.focus();
  }
  function closeBag() {
    scrim.classList.remove('on'); setTimeout(() => { scrim.hidden = true; }, 350);
    bagEl.classList.remove('open'); bagEl.setAttribute('aria-hidden', 'true');
    bagBtn.setAttribute('aria-expanded', 'false'); bagBtn.focus();
  }
  bagBtn.addEventListener('click', openBag);
  $('#bagClose').addEventListener('click', closeBag);
  scrim.addEventListener('click', closeBag);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && bagEl.classList.contains('open')) closeBag(); });

  $('#checkoutBtn').addEventListener('click', async () => {
    const btn = $('#checkoutBtn'), msg = $('#bagMsg');
    btn.disabled = true; btn.textContent = 'Opening secure checkout…'; msg.textContent = '';
    try {
      const res = await fetch(CONFIG.checkoutEndpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: bag, note: $('#giftNote').value }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) { window.location.href = data.url; return; }
      msg.textContent = data.error || 'Checkout is not connected yet. See the README to add your Stripe key.';
    } catch {
      msg.textContent = 'Checkout could not be reached. Check your connection and try again.';
    }
    btn.disabled = false; btn.textContent = 'Go to secure checkout';
  });

  let toastTimer;
  function toast(text) {
    const t = $('#toast'); t.textContent = text; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ---------- Hero: particle heart ---------- */
  function heartHero() {
    const canvas = $('#heart');
    const ctx = canvas.getContext('2d');
    const hero = canvas.parentElement;
    const COLORS = ['#E0123F', '#F2245A', '#F6C9D4', '#F3E6C8', '#B3123A'];
    let W, H, dpr, particles = [], cx, cy, scale, running = true, t0 = performance.now();
    const mouse = { x: -9999, y: -9999 };

    // Unit heart shape (classic parametric curve), sampled for points inside it.
    const shape = new Path2D();
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * Math.PI * 2;
      const x = 16 * Math.sin(t) ** 3;
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      i ? shape.lineTo(x, y) : shape.moveTo(x, y);
    }
    shape.closePath();

    function samplePoints(n) {
      const pts = [];
      let guard = 0;
      while (pts.length < n && guard++ < n * 20) {
        const x = Math.random() * 34 - 17, y = Math.random() * 30 - 17;
        if (ctx.isPointInPath(shape, x, y)) pts.push({ x, y });
      }
      return pts;
    }

    function layout() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = hero.clientWidth; H = hero.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      const mobile = W < 720;
      cx = mobile ? W * 0.5 : W * 0.7;
      cy = mobile ? H * 0.3 : H * 0.5;
      scale = Math.min(mobile ? W * 0.75 : W * 0.4, H * (mobile ? 0.5 : 0.78)) / 34;
      const count = mobile ? 650 : 1500;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const pts = samplePoints(count);
      const old = particles;
      particles = pts.map((p, i) => {
        const prev = old[i];
        return {
          hx: p.x, hy: p.y,
          x: prev ? prev.x : Math.random() * W, y: prev ? prev.y : Math.random() * H,
          vx: 0, vy: 0,
          r: Math.random() * 1.6 + 0.5,
          c: COLORS[(Math.random() * COLORS.length) | 0],
          depth: Math.random(),
        };
      });
    }

    function beat(time) {
      // Double "lub-dub" pulse every 1.3s.
      const p = (time % 1300) / 1300;
      const a = Math.exp(-((p - 0.08) ** 2) / 0.002);
      const b = Math.exp(-((p - 0.24) ** 2) / 0.002) * 0.6;
      return 1 + 0.045 * (a + b);
    }

    function frame(now) {
      if (!running) return;
      const elapsed = now - t0;
      const s = scale * beat(now);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const assemble = Math.min(1, elapsed / 1600);
      const k = 0.012 + 0.05 * assemble * assemble;
      for (const p of particles) {
        const tx = cx + p.hx * s, ty = cy + p.hy * s;
        p.vx += (tx - p.x) * k; p.vy += (ty - p.y) * k;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { const f = (14000 - d2) / 14000 * 3.2; const d = Math.sqrt(d2) || 1; p.vx += dx / d * f; p.vy += dy / d * f; }
        p.vx *= 0.82; p.vy *= 0.82;
        p.x += p.vx; p.y += p.vy;
        ctx.globalAlpha = 0.45 + p.depth * 0.55;
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }

    function drawStatic() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const p of particles) {
        ctx.globalAlpha = 0.45 + p.depth * 0.55; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(cx + p.hx * scale, cy + p.hy * scale, p.r, 0, 6.283); ctx.fill();
      }
    }

    layout();
    if (reduceMotion) { drawStatic(); addEventListener('resize', () => { layout(); drawStatic(); }); return; }

    addEventListener('resize', layout);
    hero.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(([entry]) => {
      const was = running; running = entry.isIntersecting;
      if (running && !was) requestAnimationFrame(frame);
    }).observe(hero);
    requestAnimationFrame(frame);
  }

  /* ---------- Boot ---------- */
  $('#year').textContent = new Date().getFullYear();
  renderDeadline();
  heartHero();
  fetch('/data/products.json')
    .then((r) => r.json())
    .then((data) => { products = data; renderGrid(); renderBag(); })
    .catch(() => { grid.innerHTML = '<li class="bag-empty">Gifts could not load. Refresh the page to try again.</li>'; });
})();
