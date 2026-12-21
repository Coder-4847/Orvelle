/* ==========================================================================
   main.js — page behaviour. Each page has data-page="..." on <body> and one
   init function below. Shared helpers come first.
   ========================================================================== */

const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = UI.esc;

/* ---- Scroll reveal: fade up when an element enters the screen ---- */
const Reveal = (function () {
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }) : null;

  /* Find every .reveal inside root; children of [data-stagger] get a delay */
  function scan(root) {
    $$('[data-stagger]', root || document).forEach(function (group) {
      Array.from(group.children).forEach(function (child, i) { child.classList.add('reveal'); child.style.setProperty('--i', Math.min(i, 6)); });
    });
    $$('.reveal:not(.in)', root || document).forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });
  }
  return { scan: scan };
})();

/* ---- A product card (shop, collection, "you may also like") ---- */
function productCard(p, i) {
  return '<article class="card reveal" style="--i:' + ((i || 0) % 4) + '">' +
    '<div class="card-media"><a class="card-link" href="product.html?id=' + p.id + '" aria-label="' + esc(p.name) + '">' +
      '<div class="card-stage">' + (p.tag ? '<span class="tag">' + esc(p.tag) + '</span>' : '') +
      '<div class="card-bottle">' + bottleFor(p) + '</div></div></a>' +
      '<button class="card-add" type="button" data-quick-add="' + p.id + '">Quick add</button></div>' +
    '<a class="card-body" href="product.html?id=' + p.id + '" tabindex="-1">' +
      '<p class="eyebrow-sm">' + esc(rangeName(p)) + '</p>' +
      '<h3 class="card-name"><span>' + esc(p.name) + '</span></h3>' +
      '<p class="price">from ' + formatPrice(fromPrice(p)) + '</p></a></article>';
}

/* "Quick add" puts the smallest size in the bag */
document.addEventListener('click', function (e) {
  const btn = e.target.closest('[data-quick-add]');
  if (!btn) return;
  const p = findProduct(btn.dataset.quickAdd);
  if (p) Cart.add({ id: p.id, size: p.sizes[0].label, qty: 1 });
});

/* ---- Newsletter (fake): validates, then says thank you ---- */
function initNewsletter() {
  $$('[data-newsletter]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = $('input', form), msg = $('.msg', form.parentNode);
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
      if (!ok) { msg.className = 'msg msg--error'; msg.textContent = 'Please enter a valid email address.'; input.focus(); return; }
      form.hidden = true;
      msg.className = 'msg msg--ok'; msg.textContent = 'Thank you. The next letter from the house will find you soon.';
    });
  });
}

/* ==========================================================================
   HOME
   ========================================================================== */
function initHome() {
  // three range panels, built from the catalogue so prices never go stale
  const panels = RANGE_ORDER.map(function (id) {
    const r = RANGES[id], list = PRODUCTS.filter(p => p.range === id);
    const trio = [list[1], list[0], list[2]];     // centre bottle is the first scent
    const cls = ['b b--side', 'b b--mid', 'b b--side'];
    const lowest = Math.min.apply(null, list.map(fromPrice));
    return '<article class="panel reveal">' +
      '<a class="panel-visual" href="collection.html?range=' + id + '" aria-label="Explore ' + r.name + '">' +
        trio.map((p, i) => '<span class="' + cls[i] + '">' + bottleFor(p) + '</span>').join('') + '</a>' +
      '<div class="panel-text"><span class="eyebrow">Range ' + r.numeral + ' · ' + esc(r.tagline) + '</span>' +
        '<h2>' + r.name + '</h2><hr class="rule"><p class="measure">' + esc(r.story[0]) + '</p>' +
        '<span class="price">Four scents · from ' + formatPrice(lowest) + '</span>' +
        '<a class="btn" href="collection.html?range=' + id + '">Explore ' + r.name + '</a></div></article>';
  });
  $('#range-panels').innerHTML = panels.join('');

  $('#hero-bottle').innerHTML = bottleFor(PRODUCTS[0]);
  $('#rares-bottles').innerHTML = RARES.map(function (p) { return '<figure>' + bottleFor(p) + '</figure>'; }).join('');
  $('#discovery-visual').innerHTML = renderBottle('discovery', {});
}

/* ==========================================================================
   SHOP  (also shows the wishlist when the address has ?wishlist=1)
   ========================================================================== */
function initShop() {
  const params = new URLSearchParams(location.search);
  const wishMode = params.get('wishlist') === '1';
  const els = { range: $('#f-range'), family: $('#f-family'), price: $('#f-price'), sort: $('#f-sort') };
  const grid = $('#grid'), count = $('#result-count');

  // start from the address bar, ignoring anything unexpected
  const pick = (el, v) => { if (v && $$('option', el).some(o => o.value === v)) el.value = v; };
  pick(els.range, params.get('range')); pick(els.family, params.get('family'));
  pick(els.price, params.get('price')); pick(els.sort, params.get('sort'));

  if (wishMode) {
    $('#shop-title').textContent = 'Your Wishlist';
    $('#shop-lead').textContent = 'The pieces you have set aside.';
    document.title = 'Wishlist — Maison Orvelle';
  }

  function matchesPrice(p, band) {
    const v = fromPrice(p);
    return band === 'all' || (band === 'low' && v < 600) || (band === 'mid' && v >= 600 && v <= 1000) || (band === 'high' && v > 1000);
  }

  function render() {
    let list = wishMode ? Cart.Wish.list().map(findProduct).filter(Boolean) : PRODUCTS.slice();
    list = list.filter(p =>
      (els.range.value === 'all' || p.range === els.range.value) &&
      (els.family.value === 'all' || p.family === els.family.value) &&
      matchesPrice(p, els.price.value));
    const s = els.sort.value;
    if (s === 'price-asc') list.sort((a, b) => fromPrice(a) - fromPrice(b));
    if (s === 'price-desc') list.sort((a, b) => fromPrice(b) - fromPrice(a));
    if (s === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'en'));

    count.textContent = list.length + (list.length === 1 ? ' fragrance' : ' fragrances');
    if (!list.length) {
      grid.innerHTML = wishMode && Cart.Wish.list().length === 0
        ? '<div class="empty-state"><p class="serif-lg">Nothing saved yet</p><p>Tap the heart on any fragrance to keep it here.</p><a class="btn" href="shop.html">Browse the collection</a></div>'
        : '<div class="empty-state"><p class="serif-lg">No fragrance matches</p><p>Try widening your selection.</p><button class="btn" type="button" id="clear-filters">Clear filters</button></div>';
    } else {
      grid.innerHTML = list.map(productCard).join('');
    }
    Reveal.scan(grid);

    // keep the address bar in step so a filtered view can be shared
    const q = new URLSearchParams();
    if (wishMode) q.set('wishlist', '1');
    Object.keys(els).forEach(k => { if (els[k].value !== els[k].options[0].value) q.set(k, els[k].value); });
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
  }

  Object.keys(els).forEach(k => els[k].addEventListener('change', render));
  grid.addEventListener('click', function (e) {
    if (!e.target.closest('#clear-filters')) return;
    ['range', 'family', 'price'].forEach(k => { els[k].value = 'all'; });
    render();
  });
  window.addEventListener('wish:change', function () { if (wishMode) render(); });
  render();
}

/* ==========================================================================
   COLLECTION  (?range=atelier | heritage | voyage)
   ========================================================================== */
function initCollection() {
  const id = new URLSearchParams(location.search).get('range');
  const root = $('#collection-root');
  if (id === 'rares') { location.replace('collectors.html'); return; }
  const r = RANGES[id];
  if (!r || RANGE_ORDER.indexOf(id) < 0) {
    root.innerHTML = '<div class="container page-top empty-state"><p class="serif-lg">Collection not found</p><a class="btn" href="shop.html">View all fragrances</a></div>';
    return;
  }
  const list = PRODUCTS.filter(p => p.range === id);
  const hero = list[0];
  document.title = r.name + ' — Maison Orvelle';
  $('meta[name="description"]').content = r.intro;

  const others = RANGE_ORDER.filter(x => x !== id).map(x =>
    '<a class="other-range" href="collection.html?range=' + x + '"><div><span class="eyebrow-sm">Range ' + RANGES[x].numeral + '</span><h3>' + RANGES[x].name + '</h3></div><span class="link">Explore</span></a>').join('');

  root.innerHTML =
    '<div class="container range-hero">' +
      '<div class="range-hero-text"><span class="eyebrow">Range ' + r.numeral + ' · ' + esc(r.tagline) + '</span>' +
        '<h1>' + r.name + '</h1><hr class="rule">' +
        r.story.map(t => '<p class="mt-3 measure">' + esc(t) + '</p>').join('') +
        '<dl class="facts mt-5">' + r.facts.map(f => '<div><dt>' + esc(f[1]) + '</dt><dd>' + f[0] + '</dd></div>').join('') + '</dl></div>' +
      '<div class="range-hero-visual hero-rise"><div class="float">' + bottleFor(hero) + '</div></div>' +
    '</div>' +
    '<section class="container section--tight"><div class="section-title"><h2>The Scents</h2><a class="link" href="shop.html?range=' + id + '">View in shop</a></div>' +
      '<div class="grid" id="collection-grid">' + list.map(productCard).join('') + '</div></section>' +
    '<section class="container section"><span class="eyebrow">Also from the house</span><div class="other-ranges">' + others + '</div></section>';
  Reveal.scan(root);
}

/* ==========================================================================
   PRODUCT  (?id=ambre-dore)
   ========================================================================== */
function initProduct() {
  const root = $('#product-root');
  const id = new URLSearchParams(location.search).get('id');
  if (id === DISCOVERY.id) { location.replace('discovery.html'); return; }
  const p = findProduct(id);
  if (!p) {
    root.innerHTML = '<div class="container page-top empty-state"><p class="serif-lg">We could not find that fragrance</p><a class="btn" href="shop.html">Back to the collection</a></div>';
    return;
  }
  document.title = p.name + ' — Maison Orvelle';
  $('meta[name="description"]').content = p.desc;

  const isVoyage = p.range === 'voyage';
  const isRare = p.range === 'rares';
  const r = RANGES[p.range];
  const state = { size: 0, qty: 1, gift: false, engraving: '' };

  const sizesHTML = p.sizes.map((s, i) =>
    '<label class="size"><input type="radio" name="size" value="' + i + '"' + (i === 0 ? ' checked' : '') + '><span>' + esc(s.label) + '<small>' + formatPrice(s.price) + '</small></span></label>').join('');

  const pyramid = p.notes
    ? '<div class="container"><div class="pyramid reveal" data-stagger>' +
        [['Top', p.notes.top], ['Heart', p.notes.heart], ['Base', p.notes.base]].map(n => '<div><span class="eyebrow-sm">' + n[0] + '</span><h3>' + esc(n[1]) + '</h3></div>').join('') + '</div></div>'
    : '<div class="container"><div class="contents reveal"><span class="eyebrow-sm">In the case</span><ul>' + p.contents.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul></div></div>';

  // "you may also like": same range first, then the rest of the core scents
  const pool = (isRare ? RARES : PRODUCTS).filter(x => x.id !== p.id && x.range === p.range)
    .concat(PRODUCTS.filter(x => x.id !== p.id && x.range !== p.range));
  const also = pool.slice(0, 4);

  root.innerHTML =
    '<div class="container pd">' +
      '<div class="pd-stage">' + (p.tag ? '<span class="tag">' + esc(p.tag) + '</span>' : '') +
        '<div class="pd-bottle hero-rise" id="pd-bottle"><div class="float">' + bottleFor(p) + '</div></div></div>' +
      '<div class="pd-info">' +
        '<p class="crumbs"><a href="shop.html">Shop</a> / <a href="' + (isRare ? 'collectors.html' : 'collection.html?range=' + p.range) + '">' + esc(r.name) + '</a></p>' +
        '<h1>' + esc(p.name) + '</h1>' +
        '<p class="pd-price" id="pd-price" aria-live="polite"></p>' +
        '<p class="pd-desc">' + esc(p.desc) + '</p>' +
        (isRare ? '<div class="edition-box"><span class="eyebrow-sm">Numbered edition</span><strong>' + p.remaining + ' of ' + p.edition + ' pieces remaining</strong>' +
          '<span class="small">' + esc(p.spec) + '. Presented in a wooden case with a certificate of authenticity.</span></div>' : '') +
        '<div class="opt"><span class="label" id="size-label">' + (p.sizes.length > 1 ? 'Size' : 'Format') + '</span><div class="sizes" role="radiogroup" aria-labelledby="size-label">' + sizesHTML + '</div></div>' +
        (isVoyage ? '<div class="opt"><label class="label" for="engrave">Engraving · up to 3 initials, complimentary</label>' +
          '<input class="engrave-input" id="engrave" type="text" maxlength="3" autocomplete="off" spellcheck="false" placeholder="ABC" inputmode="text"></div>' : '') +
        '<div class="opt"><label class="check"><input type="checkbox" id="gift"><span>Gift wrapping +' + formatPrice(Cart.GIFT_FEE) + '</span></label></div>' +
        '<div class="buy-row">' +
          '<div class="stepper" role="group" aria-label="Quantity"><button type="button" id="qty-dec" aria-label="Decrease quantity" disabled>−</button><span id="qty" aria-live="polite">1</span><button type="button" id="qty-inc" aria-label="Increase quantity">+</button></div>' +
          '<button class="btn btn--solid" type="button" id="add-to-bag">Add to bag</button>' +
          '<button class="wish-btn" type="button" id="wish" aria-pressed="false" aria-label="Add to wishlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.7-7.5-10.3A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.6c0 5.6-7.5 10.3-7.5 10.3z"/></svg></button>' +
        '</div>' +
        '<div class="accordion">' +
          '<details><summary>Details</summary><div class="acc-body"><p>Eau de parfum, composed in Grasse and filled by hand in our Dubai atelier.' + (isVoyage ? ' The flacon is refillable and arrives in its trunk-style case.' : '') + '</p><p>' + (p.notes ? 'Top: ' + esc(p.notes.top) + '. Heart: ' + esc(p.notes.heart) + '. Base: ' + esc(p.notes.base) + '.' : 'Contents: ' + esc(p.contents.join(', ')) + '.') + '</p></div></details>' +
          '<details><summary>Delivery</summary><div class="acc-body"><p>Complimentary on orders over AED 500, otherwise AED 35. Dubai and Abu Dhabi: one to two working days. Other emirates: two to four.</p><p>Every order is wrapped by hand before it leaves the atelier.</p></div></details>' +
          '<details><summary>Returns</summary><div class="acc-body"><p>Unopened pieces may be returned within 14 days. For reasons of hygiene, opened fragrance and engraved pieces cannot be returned.</p></div></details>' +
        '</div>' +
      '</div>' +
    '</div>' + pyramid +
    '<section class="container section"><div class="section-title"><h2>You may also like</h2></div><div class="grid" data-stagger>' + also.map(productCard).join('') + '</div></section>';

  // ----- live behaviour -----
  const priceEl = $('#pd-price'), qtyEl = $('#qty'), decBtn = $('#qty-dec'), incBtn = $('#qty-inc');
  function update() {
    const unit = p.sizes[state.size].price + (state.gift ? Cart.GIFT_FEE : 0);
    priceEl.textContent = formatPrice(unit);
    qtyEl.textContent = state.qty;
    decBtn.disabled = state.qty <= 1; incBtn.disabled = state.qty >= Cart.MAX_QTY;
  }
  $$('input[name="size"]', root).forEach(function (input) {
    input.addEventListener('change', function () { state.size = Number(input.value); update(); });
  });
  $('#gift').addEventListener('change', function (e) { state.gift = e.target.checked; update(); });
  decBtn.addEventListener('click', function () { state.qty = Math.max(1, state.qty - 1); update(); });
  incBtn.addEventListener('click', function () { state.qty = Math.min(Cart.MAX_QTY, state.qty + 1); update(); });

  if (isVoyage) {
    const input = $('#engrave'), text = $('.b-engrave', root);
    input.addEventListener('input', function () {
      input.value = input.value.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3);   // letters only
      state.engraving = input.value; text.textContent = input.value;                      // live preview on the bottle
    });
  }

  $('#add-to-bag').addEventListener('click', function () {
    Cart.add({ id: p.id, size: p.sizes[state.size].label, qty: state.qty, gift: state.gift, engraving: state.engraving });
  });

  const wishBtn = $('#wish');
  function syncWish() {
    const on = Cart.Wish.has(p.id);
    wishBtn.setAttribute('aria-pressed', on); wishBtn.setAttribute('aria-label', on ? 'Remove from wishlist' : 'Add to wishlist');
  }
  wishBtn.addEventListener('click', function () { Cart.Wish.toggle(p.id); syncWish(); });
  syncWish(); update();
  Reveal.scan(root);
}

/* ==========================================================================
   CART PAGE
   ========================================================================== */
function initCart() {
  const root = $('#cart-root');
  let promoMsg = null;     // { ok, text } shown under the promo field

  root.innerHTML =
    '<div class="empty-state" id="cart-empty" hidden><p class="serif-lg">Your bag is empty</p><p>Discover the collection and add something you will wear.</p><a class="btn" href="shop.html">Shop the collection</a></div>' +
    '<div class="cart-layout" id="cart-full">' +
      '<div><div id="cart-progress"></div><ul class="lines" id="cart-lines"></ul><p class="mt-3"><a class="link" href="shop.html">Continue shopping</a></p></div>' +
      '<aside class="summary" aria-label="Order summary"><h2>Summary</h2>' +
        '<dl id="cart-numbers"></dl><p class="small" id="cart-vat"></p>' +
        '<form class="sum-block" id="promo-form" novalidate><div class="promo"><label class="field"><span>Promo code</span><input type="text" id="promo-input" autocomplete="off" spellcheck="false" placeholder="Enter code"></label>' +
          '<button class="btn" type="submit" id="promo-btn">Apply</button></div><p class="msg" id="promo-msg" role="status"></p></form>' +
        '<div class="sum-block"><label class="field" style="margin:0"><span>Add a complimentary sample</span><select id="sample-select"><option value="">No sample</option>' +
          PRODUCTS.map(p => '<option value="' + p.id + '">' + esc(p.name) + ' · 2 ml</option>').join('') + '</select></label></div>' +
        '<a class="btn btn--solid btn--block mt-4" href="checkout.html" id="checkout-link">Proceed to checkout</a>' +
      '</aside></div>';

  const promoInput = $('#promo-input'), promoBtn = $('#promo-btn'), promoMsgEl = $('#promo-msg');

  function row(label, value, cls) { return '<div class="sum-row ' + (cls || '') + '"><dt>' + label + '</dt><dd>' + value + '</dd></div>'; }

  function render() {
    const ls = Cart.lines(), t = Cart.totals();
    $('#cart-empty').hidden = ls.length > 0;
    $('#cart-full').hidden = ls.length === 0;
    $('#cart-progress').innerHTML = UI.progressHTML(t);
    $('#cart-lines').innerHTML = ls.map(UI.lineHTML).join('');
    let rows = row('Subtotal', formatPrice(t.subtotal));
    if (t.discount) rows += row('Promo ' + esc(Cart.promo), '− ' + formatPrice(t.discount));
    if (Cart.sample) rows += row('Complimentary sample', esc(findProduct(Cart.sample).name) + ', 2 ml');
    rows += row('Delivery', t.delivery ? formatPrice(t.delivery) : 'Complimentary');
    rows += row('Total', formatPrice(t.total), 'sum-row--total');
    $('#cart-numbers').innerHTML = rows;
    $('#cart-vat').textContent = 'Includes ' + formatPrice(t.vat) + ' VAT (5%).';
    // keep the promo + sample controls in step without rebuilding them
    promoInput.value = Cart.promo || promoInput.value;
    promoInput.readOnly = !!Cart.promo;
    promoBtn.textContent = Cart.promo ? 'Remove' : 'Apply';
    $('#sample-select').value = Cart.sample;
    promoMsgEl.className = 'msg' + (promoMsg ? (promoMsg.ok ? ' msg--ok' : ' msg--error') : '');
    promoMsgEl.textContent = promoMsg ? promoMsg.text : '';
  }

  $('#promo-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (Cart.promo) { Cart.clearPromo(); promoInput.value = ''; promoMsg = { ok: true, text: 'Code removed.' }; render(); return; }
    promoMsg = Cart.applyPromo(promoInput.value).ok ? { ok: true, text: 'Code applied: 10% off your order.' } : { ok: false, text: promoInput.value.trim() ? 'That code is not valid.' : 'Please enter a code.' };
    render();
  });
  $('#sample-select').addEventListener('change', function (e) { Cart.setSample(e.target.value); });
  window.addEventListener('cart:change', render);
  render();
}

/* ==========================================================================
   START: run the init function that matches this page
   ========================================================================== */
(function () {
  const page = document.body.dataset.page;
  const pages = { home: initHome, shop: initShop, collection: initCollection, product: initProduct, cart: initCart };
  if (pages[page]) pages[page]();
  initNewsletter();
  Reveal.scan(document);
})();
