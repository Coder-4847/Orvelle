/* ==========================================================================
   cart.js — cart, wishlist, promo code and totals. No page markup in here.
   The cart is saved in localStorage; if storage is blocked it still works for
   the current page. Prices are never stored: they are looked up from data.js.
   ========================================================================== */

const Cart = (function () {
  const CART_KEY = 'orvelle.cart.v1';
  const WISH_KEY = 'orvelle.wish.v1';

  const FREE_DELIVERY_OVER = 500;  // AED
  const DELIVERY_FEE = 35;         // AED, when under the free threshold
  const GIFT_FEE = 40;             // AED per item
  const VAT_RATE = 0.05;           // prices already include VAT
  const MAX_QTY = 10;
  const PROMOS = { ORVELLE10: 0.10 };

  /* ---- storage (always wrapped in try/catch) ---- */
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked */ }
  }

  /* ---- cleaning: never trust what is in storage ---- */
  function cleanInitials(text) {
    return String(text || '').replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3);
  }

  function lineKey(i) {
    return [i.id, i.size, i.gift ? 1 : 0, i.engraving || '', (i.picks || []).join('+')].join('|');
  }

  function cleanItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const product = findProduct(String(raw.id));
    if (!product) return null;
    const qty = Math.floor(Number(raw.qty));
    if (!(qty >= 1)) return null;
    const size = product.sizes.some(s => s.label === raw.size) ? raw.size : product.sizes[0].label;
    const item = {
      id: product.id,
      size: size,
      qty: Math.min(qty, MAX_QTY),
      gift: !!raw.gift,
      engraving: product.range === 'voyage' ? cleanInitials(raw.engraving) : '',
      picks: []
    };
    if (product.id === DISCOVERY.id) {
      const picks = Array.isArray(raw.picks) ? raw.picks.filter(id => PRODUCTS.some(p => p.id === id)) : [];
      if (picks.length !== DISCOVERY.picks) return null;
      item.picks = picks;
      item.gift = false;
    }
    item.key = lineKey(item);
    return item;
  }

  function loadState() {
    const s = load(CART_KEY, {});
    const items = [];
    (Array.isArray(s.items) ? s.items : []).forEach(raw => {
      const item = cleanItem(raw);
      if (!item) return;
      const same = items.find(x => x.key === item.key);
      if (same) same.qty = Math.min(same.qty + item.qty, MAX_QTY); else items.push(item);
    });
    const sample = findProduct(s.sample) && PRODUCTS.some(p => p.id === s.sample) ? s.sample : '';
    const promo = PROMOS[s.promo] ? s.promo : '';
    return { items: items, promo: promo, sample: sample };
  }

  let state = loadState();
  let wish = (function () {
    const w = load(WISH_KEY, []);
    return Array.isArray(w) ? w.filter(id => PRODUCTS.some(p => p.id === id) || RARES.some(p => p.id === id)) : [];
  })();

  function changed(detail) {
    save(CART_KEY, state);
    window.dispatchEvent(new CustomEvent('cart:change', { detail: detail || {} }));
  }

  /* Keep several open tabs in step */
  window.addEventListener('storage', function (e) {
    if (e.key === CART_KEY) { state = loadState(); window.dispatchEvent(new CustomEvent('cart:change')); }
    if (e.key === WISH_KEY) { window.dispatchEvent(new CustomEvent('wish:change')); }
  });

  /* ---- actions ---- */
  function add(raw) {
    const item = cleanItem(Object.assign({ qty: 1 }, raw));
    if (!item) return null;
    const same = state.items.find(x => x.key === item.key);
    if (same) same.qty = Math.min(same.qty + item.qty, MAX_QTY); else state.items.push(item);
    changed({ added: item.key });
    window.dispatchEvent(new CustomEvent('cart:added', { detail: { key: item.key } }));
    return item;
  }

  function remove(key) {
    state.items = state.items.filter(i => i.key !== key);
    changed();
  }

  /* Setting a quantity of 0 (or less) removes the line */
  function setQty(key, qty) {
    const item = state.items.find(i => i.key === key);
    if (!item) return;
    qty = Math.floor(Number(qty));
    if (!(qty >= 1)) return remove(key);
    item.qty = Math.min(qty, MAX_QTY);
    changed();
  }

  function applyPromo(code) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return { ok: false, message: 'Please enter a code.' };
    if (!PROMOS[code]) return { ok: false, message: 'That code is not recognised.' };
    if (state.promo === code) return { ok: true, message: 'This code is already applied.' };
    state.promo = code;
    changed();
    return { ok: true, message: 'Code applied: 10% off your order.' };
  }
  function clearPromo() { state.promo = ''; changed(); }

  function setSample(id) {
    state.sample = PRODUCTS.some(p => p.id === id) ? id : '';
    changed();
  }

  function clear() { state = { items: [], promo: '', sample: '' }; changed(); }

  /* ---- reading ---- */
  function lines() {
    return state.items.map(i => {
      const p = findProduct(i.id);
      const size = p.sizes.find(s => s.label === i.size) || p.sizes[0];
      const giftFee = i.gift ? GIFT_FEE : 0;
      const unit = size.price + giftFee;
      return {
        key: i.key, product: p, id: i.id, name: p.name, range: rangeName(p), size: size.label,
        qty: i.qty, unit: unit, total: unit * i.qty, gift: i.gift, engraving: i.engraving, picks: i.picks,
        href: i.id === DISCOVERY.id ? 'discovery.html' : 'product.html?id=' + i.id
      };
    });
  }

  function count() { return state.items.reduce((n, i) => n + i.qty, 0); }

  function totals() {
    const subtotal = lines().reduce((n, l) => n + l.total, 0);
    const rate = PROMOS[state.promo] || 0;
    const discount = Math.round(subtotal * rate);
    const hasItems = state.items.length > 0;
    const delivery = !hasItems || subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
    const total = subtotal - discount + delivery;
    return {
      count: count(), subtotal: subtotal, discount: discount, delivery: delivery, total: total,
      vat: total * VAT_RATE / (1 + VAT_RATE),
      remaining: Math.max(0, FREE_DELIVERY_OVER - subtotal),
      progress: Math.min(1, subtotal / FREE_DELIVERY_OVER),
      freeDelivery: hasItems && subtotal >= FREE_DELIVERY_OVER
    };
  }

  /* ---- wishlist ---- */
  const Wish = {
    has: id => wish.includes(id),
    list: () => wish.slice(),
    toggle: function (id) {
      wish = wish.includes(id) ? wish.filter(x => x !== id) : wish.concat(id);
      save(WISH_KEY, wish);
      window.dispatchEvent(new CustomEvent('wish:change'));
      return wish.includes(id);
    }
  };

  return {
    add: add, remove: remove, setQty: setQty, clear: clear,
    applyPromo: applyPromo, clearPromo: clearPromo, setSample: setSample,
    lines: lines, totals: totals, count: count,
    get promo() { return state.promo; },
    get sample() { return state.sample; },
    FREE_DELIVERY_OVER: FREE_DELIVERY_OVER, DELIVERY_FEE: DELIVERY_FEE, GIFT_FEE: GIFT_FEE, MAX_QTY: MAX_QTY,
    Wish: Wish
  };
})();
