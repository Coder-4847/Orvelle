/* ==========================================================================
   main.js — page behaviour. Each page has data-page="..." on <body> and one
   init function below. Shared helpers come first.
   ========================================================================== */

const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = UI.esc;

/* ==========================================================================
   MOTION — reveals, image unveils, split headings, words that light up on
   scroll, parallax and counters. Everything is off with reduced motion.
   ========================================================================== */
const Reveal = (function () {
  const reduce = UI.reduceMotion;
  const io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.matches('[data-stagger]')) Array.from(e.target.children).forEach(c => c.classList.add('in'));
      if (e.target.dataset.count) countUp(e.target);
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }) : null;

  /* wrap each rendered line of a heading in a mask so it can rise into place */
  function splitLines(el) {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = '1';
    const parts = [];
    el.childNodes.forEach(function (n) {
      n.textContent.split(/\s+/).forEach(t => { if (t) parts.push({ t: t, em: n.nodeName === 'EM' }); });
    });
    el.innerHTML = parts.map(p => '<span class="wtmp">' + (p.em ? '<em>' + esc(p.t) + '</em>' : esc(p.t)) + '</span>').join(' ');
    const lines = []; let top = null;
    el.querySelectorAll('.wtmp').forEach(function (w) {
      if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.innerHTML);
    });
    el.innerHTML = lines.map((l, i) => '<span class="line-mask"><span style="--i:' + i + '">' + l.join(' ') + '</span></span>').join('');
  }

  function countUp(el) {
    const end = Number(el.dataset.count); if (!end || el.dataset.counted) return;
    el.dataset.counted = '1';
    const start = end > 1000 ? end - 40 : 0, t0 = performance.now(), dur = 1800;
    (function tick(now) {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(start + (end - start) * e);
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }

  function scan(root) {
    root = root || document;
    if (!io) { $$('.reveal, .unveil, .split-lines', root).forEach(el => el.classList.add('in')); return; }
    $$('[data-split]', root).forEach(splitLines);
    $$('[data-stagger]', root).forEach(function (group) {
      Array.from(group.children).forEach(function (child, i) { child.classList.add('reveal'); child.style.setProperty('--i', Math.min(i, 6)); });
    });
    $$('.reveal:not(.in), .unveil:not(.in), .split-lines:not(.in), [data-stagger]', root).forEach(el => io.observe(el));
  }
  return { scan: scan };
})();

/* Words of the manifesto light up as it passes through the screen */
function initWords() {
  const el = $('[data-words]'); if (!el) return;
  const html = [];
  el.childNodes.forEach(function (n) {
    n.textContent.split(/\s+/).filter(Boolean).forEach(w => html.push(n.nodeName === 'EM' ? '<em class="w">' + esc(w) + '</em>' : '<span class="w">' + esc(w) + '</span>'));
  });
  el.innerHTML = html.join(' ');
  const words = $$('.w', el);
  if (UI.reduceMotion) { words.forEach(w => w.classList.add('lit')); return; }
  function update() {
    const r = el.getBoundingClientRect(), vh = innerHeight;
    const k = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .3)));
    const n = Math.round(k * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < n));
  }
  addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  update();
}

/* Gentle parallax for anything with data-parallax="speed" */
function initParallax() {
  const els = $$('[data-parallax]');
  if (!els.length || UI.reduceMotion) return;
  let ticking = false;
  function update() {
    const vh = innerHeight;
    els.forEach(function (el) {
      if (el.classList.contains('hero-media')) {
        if (scrollY < vh * 1.2) el.style.transform = 'translate3d(0,' + (scrollY * Number(el.dataset.parallax)).toFixed(1) + 'px,0)';
        return;
      }
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const off = (r.top + r.height / 2 - vh / 2) * Number(el.dataset.parallax);
      el.style.translate = '0 ' + off.toFixed(1) + 'px';
    });
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

const ARROW = UI.ARROW;

/* ---- A product card (shop, collection, sliders, "you may also like") ---- */
function productCard(p, i) {
  const notes = p.notes ? p.notes.heart + ', ' + p.notes.base : (p.spec || '');
  return '<article class="card reveal" style="--i:' + ((i || 0) % 4) + '">' +
    '<div class="card-media"><a class="card-link" href="product.html?id=' + p.id + '" aria-label="' + esc(p.name) + '" data-cursor="View">' +
      '<div class="card-stage">' + (p.tag ? '<span class="tag">' + esc(p.tag) + '</span>' : '') + productImage(p, { alt: '' }) + '</div></a>' +
      '<button class="card-add" type="button" data-quick-add="' + p.id + '" aria-label="Add ' + esc(p.name) + ', ' + esc(p.sizes[0].label) + ', to bag"><span>Add to bag · ' + esc(p.sizes[0].label) + '</span></button></div>' +
    '<a class="card-body" href="product.html?id=' + p.id + '" tabindex="-1">' +
      '<div><p class="eyebrow-sm">' + esc(rangeName(p)) + '</p>' +
      '<h3 class="card-name"><span>' + esc(p.name) + '</span></h3>' +
      '<p class="card-notes">' + esc(notes) + '</p></div>' +
      '<p class="price">' + (p.sizes.length > 1 ? 'from ' : '') + formatPrice(fromPrice(p)) + '</p></a></article>';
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
  // 1. signatures slider: the bestsellers first, then the newest
  const sig = PRODUCTS.filter(p => p.tag === 'Bestseller').concat(PRODUCTS.filter(p => p.tag !== 'Bestseller'));
  const slider = $('#sig-slider'), bar = $('#sig-progress');
  slider.innerHTML = sig.map(productCard).join('');
  function progress() {
    const max = slider.scrollWidth - slider.clientWidth;
    const share = slider.clientWidth / slider.scrollWidth;
    bar.style.width = (share * 100) + '%';
    bar.style.transform = 'translateX(' + ((max ? slider.scrollLeft / max : 0) * (1 / share - 1) * 100) + '%)';
    $('[data-slide="-1"]').disabled = slider.scrollLeft < 4;
    $('[data-slide="1"]').disabled = slider.scrollLeft > max - 4;
  }
  slider.addEventListener('scroll', () => requestAnimationFrame(progress), { passive: true });
  addEventListener('resize', progress);
  $$('[data-slide]').forEach(b => b.addEventListener('click', function () {
    const step = slider.querySelector('.card').offsetWidth + 24;
    slider.scrollBy({ left: Number(b.dataset.slide) * step * (innerWidth > 900 ? 2 : 1), behavior: UI.reduceMotion ? 'auto' : 'smooth' });
  }));
  // drag to scroll with the mouse
  let down = false, sx = 0, sl = 0, moved = false;
  slider.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = slider.scrollLeft; });
  addEventListener('pointermove', function (e) {
    if (!down) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 6) { moved = true; slider.classList.add('dragging'); }
    slider.scrollLeft = sl - dx;
  });
  addEventListener('pointerup', function () {
    if (!down) return; down = false;
    setTimeout(() => slider.classList.remove('dragging'), 0);
  });
  slider.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  progress();

  // 2. the three ranges: hover or focus a name to change the picture
  const PICS = { atelier: 'oud-velours', heritage: 'cuir-imperial', voyage: 'mer-dor' };
  $('#range-list').innerHTML = RANGE_ORDER.map(function (id, i) {
    const r = RANGES[id], lowest = Math.min.apply(null, PRODUCTS.filter(p => p.range === id).map(fromPrice));
    return '<a class="range-item' + (i === 0 ? ' on' : '') + '" data-range="' + id + '" href="collection.html?range=' + id + '">' +
      '<span class="numeral">' + r.numeral + '.</span><h3>' + r.name + '</h3><span class="from">from ' + formatPrice(lowest) + '</span>' +
      '<p>' + esc(r.intro) + '</p></a>';
  }).join('');
  const stage = $('#range-stage');
  stage.innerHTML = RANGE_ORDER.map((id, i) => '<img src="img/p/' + PICS[id] + '.webp" width="864" height="1152" loading="lazy" alt=""' + (i === 0 ? ' class="on"' : '') + '>').join('') +
    '<figcaption id="range-cap">' + RANGES.atelier.tagline + '</figcaption>';
  const items = $$('.range-item'), imgs = $$('img', stage);
  let current = 'atelier';
  function show(id) {
    current = id;
    items.forEach(a => a.classList.toggle('on', a.dataset.range === id));
    imgs.forEach((im, i) => im.classList.toggle('on', RANGE_ORDER[i] === id));
    $('#range-cap').textContent = RANGES[id].tagline;
  }
  items.forEach(a => { a.addEventListener('mouseenter', () => show(a.dataset.range)); a.addEventListener('focus', () => show(a.dataset.range)); });
  stage.addEventListener('click', () => { location.href = 'collection.html?range=' + current; });
  // on touch screens, cycle slowly so all three are seen
  if (!matchMedia('(hover: hover)').matches && !UI.reduceMotion) setInterval(() => show(RANGE_ORDER[(RANGE_ORDER.indexOf(current) + 1) % 3]), 4200);

  // 3. rare editions
  $('#rares-grid').innerHTML = RARES.map(function (p, i) {
    return '<a class="rare-tile" href="product.html?id=' + p.id + '" data-cursor="View">' +
      '<div class="frame unveil" style="--i:' + i + '">' + productImage(p, { alt: p.name + ', numbered edition', sizes: '(min-width: 900px) 24vw, 50vw' }) + '</div>' +
      '<div class="rare-tile-body"><div><span class="eyebrow-sm">N° 0' + (i + 1) + ' · ' + p.edition + ' pieces</span><h3>' + esc(p.name) + '</h3></div>' +
      '<span class="price">' + formatPrice(p.sizes[0].price) + '</span></div></a>';
  }).join('');

  // 4. discovery: five photographs fanned like cards
  const five = ['rose-eternelle', 'sartorial', 'ambre-dore', 'jardin-secret', 'oud-velours'];
  $('#disc-fan').innerHTML = five.map(function (id, i) {
    const k = i - 2;
    return '<div class="frame" style="--r:' + (k * 7) + ';--x:' + (k * 34) + ';z-index:' + (5 - Math.abs(k)) + '"><img src="img/p/' + id + '-sm.webp" width="432" height="576" loading="lazy" alt=""></div>';
  }).join('');

  initWords();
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
const RANGE_PICS = { atelier: 'oud-velours', heritage: 'cuir-imperial', voyage: 'mer-dor' };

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
  document.title = r.name + ' — Maison Orvelle';
  $('meta[name="description"]').content = r.intro;

  const others = RANGE_ORDER.filter(x => x !== id).map((x, i) =>
    '<a class="other-range reveal" style="--i:' + i + '" href="collection.html?range=' + x + '" data-cursor="Explore"><img src="img/p/' + RANGE_PICS[x] + '.webp" alt="" loading="lazy" width="864" height="1152">' +
    '<div><div><span class="eyebrow-sm">Range ' + RANGES[x].numeral + '</span><h3>' + RANGES[x].name + '</h3></div><span class="link">Explore</span></div></a>').join('');

  root.innerHTML =
    '<div class="container range-hero">' +
      '<div class="range-hero-text"><span class="eyebrow">Range ' + r.numeral + ' · ' + esc(r.tagline) + '</span>' +
        '<h1 class="split-lines" data-split>' + r.name + '</h1>' +
        '<p class="lead mt-4 measure reveal">' + esc(r.intro) + '</p>' +
        r.story.map(t => '<p class="mt-3 measure reveal">' + esc(t) + '</p>').join('') +
        '<dl class="facts mt-5 reveal">' + r.facts.map(f => '<div><dt>' + esc(f[1]) + '</dt><dd>' + f[0] + '</dd></div>').join('') + '</dl></div>' +
      '<div class="range-hero-visual frame unveil"><img src="img/p/' + RANGE_PICS[id] + '.webp" width="864" height="1152" fetchpriority="high" alt="' + esc(findProduct(RANGE_PICS[id]).name) + ' from the ' + esc(r.name) + ' range"></div>' +
    '</div>' +
    '<section class="container section--tight"><div class="section-title"><div><span class="eyebrow">' + list.length + ' compositions</span><h2 class="split-lines" data-split>The scents</h2></div><a class="link" href="shop.html?range=' + id + '">View in shop</a></div>' +
      '<div class="grid grid--all" id="collection-grid">' + list.map(productCard).join('') + '</div></section>' +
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
    ? '<section class="night pyramid-wrap"><div class="container"><span class="eyebrow reveal">The composition</span><h2 class="split-lines" data-split style="margin-bottom:var(--s5)">Three movements</h2><div class="pyramid reveal" data-stagger>' +
        [['Top', p.notes.top, 'The first impression, bright and brief.'], ['Heart', p.notes.heart, 'What the scent becomes after an hour.'], ['Base', p.notes.base, 'What stays on the skin until morning.']]
          .map(n => '<div><span class="eyebrow-sm">' + n[0] + '</span><h3>' + esc(n[1]) + '</h3><p>' + n[2] + '</p></div>').join('') + '</div></div></section>'
    : '<section class="night pyramid-wrap"><div class="container contents reveal"><span class="eyebrow">In the case</span><ul>' + p.contents.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul></div></section>';

  // "you may also like": same range first, then the rest of the core scents
  const pool = (isRare ? RARES : PRODUCTS).filter(x => x.id !== p.id && x.range === p.range)
    .concat(PRODUCTS.filter(x => x.id !== p.id && x.range !== p.range));
  const also = pool.slice(0, 4);

  root.innerHTML =
    '<div class="container pd">' +
      '<div class="pd-stage frame unveil" id="pd-stage">' + (p.tag ? '<span class="tag">' + esc(p.tag) + '</span>' : '') +
        productImage(p, { eager: true, sizes: '(min-width: 960px) 55vw, 100vw' }) + (isVoyage ? '<span class="pd-engrave" aria-hidden="true"></span>' : '') + '</div>' +
      '<div class="pd-info">' +
        '<p class="crumbs reveal"><a href="shop.html">Shop</a> &nbsp;/&nbsp; <a href="' + (isRare ? 'collectors.html' : 'collection.html?range=' + p.range) + '">' + esc(r.name) + '</a></p>' +
        '<h1 class="split-lines" data-split>' + esc(p.name) + '</h1>' +
        '<p class="pd-tagline reveal">' + (p.notes ? esc(p.notes.top + ', ' + p.notes.heart.toLowerCase() + ', ' + p.notes.base.toLowerCase()) : esc(p.spec)) + '</p>' +
        '<p class="pd-price reveal" id="pd-price" aria-live="polite"></p>' +
        '<p class="pd-desc reveal">' + esc(p.desc) + '</p>' +
        (isRare ? '<div class="edition-box reveal"><span class="eyebrow-sm">Numbered edition</span><strong>' + p.remaining + ' of ' + p.edition + ' pieces remaining</strong>' +
          '<span class="small">' + esc(p.spec) + '. Presented in a wooden case with a certificate of authenticity.</span></div>' : '') +
        '<div class="reveal"><div class="opt"><span class="label" id="size-label">' + (p.sizes.length > 1 ? 'Size' : 'Format') + '</span><div class="sizes" role="radiogroup" aria-labelledby="size-label">' + sizesHTML + '</div></div>' +
        (isVoyage ? '<div class="opt"><label class="label" for="engrave">Engraving · up to 3 initials, complimentary</label>' +
          '<input class="engrave-input" id="engrave" type="text" maxlength="3" autocomplete="off" spellcheck="false" placeholder="ABC" inputmode="text"></div>' : '') +
        '<div class="opt"><label class="check"><input type="checkbox" id="gift"><span>Gift wrapping, +' + formatPrice(Cart.GIFT_FEE) + '</span></label></div>' +
        '<div class="buy-row">' +
          '<div class="stepper" role="group" aria-label="Quantity"><button type="button" id="qty-dec" aria-label="Decrease quantity" disabled>−</button><span id="qty" aria-live="polite">1</span><button type="button" id="qty-inc" aria-label="Increase quantity">+</button></div>' +
          '<button class="btn btn--solid" type="button" id="add-to-bag">Add to bag ' + ARROW + '</button>' +
          '<button class="wish-btn" type="button" id="wish" aria-pressed="false" aria-label="Add to wishlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.7-7.5-10.3A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.6c0 5.6-7.5 10.3-7.5 10.3z"/></svg></button>' +
        '</div>' +
        '<div class="pd-assure"><span>Complimentary delivery over AED 500</span><span>A sample with every order</span><span>Wrapped by hand</span></div>' +
        '<div class="accordion">' +
          '<details><summary>Details</summary><div class="acc-body"><p>Eau de parfum, composed in Grasse and filled by hand in our Dubai atelier.' + (isVoyage ? ' The flacon is refillable and travels in its leather trunk.' : '') + '</p><p>' + (p.notes ? 'Top: ' + esc(p.notes.top) + '. Heart: ' + esc(p.notes.heart) + '. Base: ' + esc(p.notes.base) + '.' : 'Contents: ' + esc(p.contents.join(', ')) + '.') + '</p></div></details>' +
          '<details><summary>Delivery</summary><div class="acc-body"><p>Complimentary on orders over AED 500, otherwise AED 35. Dubai and Abu Dhabi: one to two working days. Other emirates: two to four.</p><p>Every order is wrapped by hand before it leaves the atelier.</p></div></details>' +
          '<details><summary>Returns</summary><div class="acc-body"><p>Unopened pieces may be returned within 14 days. For reasons of hygiene, opened fragrance and engraved pieces cannot be returned.</p></div></details>' +
        '</div></div>' +
      '</div>' +
    '</div>' + pyramid +
    '<section class="container section"><div class="section-title"><div><span class="eyebrow">Continue the discovery</span><h2 class="split-lines" data-split>You may also like</h2></div><a class="link" href="shop.html">All fragrances</a></div><div class="grid grid--four">' + also.map(productCard).join('') + '</div></section>';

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
    const input = $('#engrave'), text = $('.pd-engrave', root);
    input.addEventListener('input', function () {
      input.value = input.value.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3);   // letters only
      state.engraving = input.value; text.textContent = input.value;                      // live preview on the glass
    });
  }

  // click the photograph to look closer; the zoom follows the pointer
  const stageEl = $('#pd-stage');
  stageEl.addEventListener('click', function () { stageEl.classList.toggle('zoom'); });
  stageEl.addEventListener('pointermove', function (e) {
    const b = stageEl.getBoundingClientRect();
    stageEl.style.setProperty('--zx', ((e.clientX - b.left) / b.width * 100) + '%');
    stageEl.style.setProperty('--zy', ((e.clientY - b.top) / b.height * 100) + '%');
  });
  stageEl.addEventListener('pointerleave', () => stageEl.classList.remove('zoom'));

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
    '<div class="empty-state" id="cart-empty" hidden><p class="serif-lg">Your bag is empty</p><p>Nothing has been chosen yet.</p><a class="btn" href="shop.html">Shop the collection</a></div>' +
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
    const r = Cart.applyPromo(promoInput.value);
    promoMsg = { ok: r.ok, text: r.message };
    render();
  });
  $('#sample-select').addEventListener('change', function (e) { Cart.setSample(e.target.value); });
  window.addEventListener('cart:change', render);
  render();
}

/* ---- Shared form helpers ---- */
function setError(input, message) {
  const err = document.getElementById('e-' + input.id);
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (message) input.setAttribute('aria-describedby', 'e-' + input.id); else input.removeAttribute('aria-describedby');
  if (err) err.textContent = message || '';
  return !message;
}
/* rules: { fieldId: function(value) -> error text or '' } ; focuses the first bad field */
function validate(rules) {
  let first = null;
  Object.keys(rules).forEach(function (id) {
    const input = document.getElementById(id);
    const ok = setError(input, rules[id](input.value.trim()));
    if (!ok && !first) first = input;
  });
  if (first) first.focus();
  return !first;
}
const need = label => v => v ? '' : 'Please enter ' + label + '.';
function fieldHTML(id, label, attrs, full) {
  return '<label class="field' + (full ? ' full' : '') + '"><span>' + label + '</span><input id="' + id + '" type="text" ' + (attrs || '') + '><em class="err" id="e-' + id + '" role="alert"></em></label>';
}

/* ==========================================================================
   COLLECTORS — Les Éditions Rares
   ========================================================================== */
function initCollectors() {
  $('#rares-root').innerHTML = RARES.map(function (p, i) {
    const pct = Math.round(p.remaining / p.edition * 100);
    return '<article class="rare">' +
      '<a class="rare-visual frame unveil" href="product.html?id=' + p.id + '" aria-label="' + esc(p.name) + '" data-cursor="View">' + productImage(p, { alt: '', sizes: '(min-width: 900px) 45vw, 100vw', eager: i === 0 }) + '</a>' +
      '<div><span class="rare-num reveal">N° 0' + (i + 1) + ' — of ' + p.edition + '</span><h2 class="split-lines" data-split>' + esc(p.name) + '</h2><hr class="rule reveal">' +
        '<p class="measure reveal">' + esc(p.desc) + '</p><p class="small mt-2 reveal">' + esc(p.spec) + '</p>' +
        '<div class="counter reveal"><p><strong>' + p.remaining + '</strong> of ' + p.edition + ' pieces remaining</p>' +
          '<div class="bar" role="img" aria-label="' + p.remaining + ' of ' + p.edition + ' pieces remaining"><i style="width:' + pct + '%"></i></div></div>' +
        '<p class="cert reveal">Numbered by hand and delivered in a wooden presentation case with a certificate of authenticity.</p>' +
        '<span class="price-lg reveal">' + formatPrice(p.sizes[0].price) + '</span>' +
        '<div class="rare-actions reveal"><button class="btn btn--solid" type="button" data-quick-add="' + p.id + '">Add to bag ' + ARROW + '</button>' +
        '<a class="link" href="product.html?id=' + p.id + '">View details</a></div></div></article>';
  }).join('');
  Reveal.scan($('#rares-root'));
}

/* ==========================================================================
   DISCOVERY — pick any 5 scents
   ========================================================================== */
function initDiscovery() {
  const need5 = DISCOVERY.picks;
  $('#picks').innerHTML = PRODUCTS.map(function (p, i) {
    return '<label class="pick reveal" style="--i:' + (i % 4) + '"><input type="checkbox" value="' + p.id + '"><span class="pick-mark" aria-hidden="true"></span>' +
      '<span class="pick-img">' + productImage(p, { size: 'sm', alt: '', sizes: '(min-width: 1200px) 15vw, 30vw' }) + '</span>' +
      '<strong>' + esc(p.name) + '</strong><small>' + esc(RANGES[p.range].name) + ' · ' + esc(p.notes.top + ', ' + p.notes.heart + ', ' + p.notes.base) + '</small></label>';
  }).join('');
  const boxes = $$('#picks input'), count = $('#pick-count'), add = $('#pick-add'), visual = $('#pick-visual'), status = $('#pick-status');
  let shown = [];

  function update() {
    const ids = boxes.filter(b => b.checked).map(b => b.value);
    boxes.forEach(b => { b.disabled = !b.checked && ids.length >= need5; });   // stop at five
    count.textContent = ids.length + ' of ' + need5 + ' chosen';
    add.disabled = ids.length !== need5;
    // only redraw vials that changed, so new ones animate in and the rest stay still
    const slots = $$('.vial', visual);
    for (let i = 0; i < need5; i++) {
      if (shown[i] === ids[i]) continue;
      slots[i].className = 'vial' + (ids[i] ? ' full' : '');
      slots[i].innerHTML = ids[i] ? productImage(findProduct(ids[i]), { size: 'sm', alt: '', sizes: '60px' }) : (i + 1);
    }
    shown = ids.slice();
    status.textContent = ids.length === need5 ? 'Your set is complete.' : 'Choose ' + (need5 - ids.length) + ' more to continue.';
  }
  visual.innerHTML = '<div class="vials">' + Array.from({ length: need5 }, (_, i) => '<span class="vial">' + (i + 1) + '</span>').join('') + '</div>';
  boxes.forEach(b => b.addEventListener('change', update));
  add.addEventListener('click', function () {
    const ids = boxes.filter(b => b.checked).map(b => b.value).sort();
    Cart.add({ id: DISCOVERY.id, size: DISCOVERY.sizes[0].label, qty: 1, picks: ids });
  });
  update();
}

/* ==========================================================================
   CHECKOUT — 3 steps, demonstration payment (card values are never stored)
   ========================================================================== */
const EMIRATES = ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'];
const METHODS = {
  standard: { name: 'Standard delivery', note: 'One to two working days in Dubai and Abu Dhabi, two to four elsewhere.' },
  express: { name: 'Express delivery', note: 'Next working day in Dubai, Abu Dhabi and Sharjah.', fee: 60 },
  collect: { name: 'Collect from a boutique', note: 'Ready within two hours at The Dubai Mall or Mall of the Emirates.', fee: 0 }
};

function initCheckout() {
  const root = $('#checkout-root');
  if (!Cart.count()) {
    root.innerHTML = '<div class="empty-state"><p class="serif-lg">Your bag is empty</p><p>Add a fragrance before checking out.</p><a class="btn" href="shop.html">Shop the collection</a></div>';
    return;
  }
  const info = {}, state = { step: 1, method: 'standard' };

  root.innerHTML =
    '<nav class="steps" aria-label="Checkout progress"><ol id="steps">' + ['Delivery', 'Delivery method', 'Payment'].map(n => '<li><button type="button" disabled>' + n + '</button></li>').join('') + '</ol></nav>' +
    '<div class="checkout-layout"><div>' +
      /* step 1 */
      '<form class="step" id="step-1" novalidate><h2 tabindex="-1">Delivery details</h2><div class="form-grid">' +
        fieldHTML('first', 'First name', 'autocomplete="given-name"') + fieldHTML('last', 'Last name', 'autocomplete="family-name"') +
        '<label class="field"><span>Email</span><input id="email" type="email" autocomplete="email"><em class="err" id="e-email" role="alert"></em></label>' +
        '<label class="field"><span>Mobile</span><input id="phone" type="tel" autocomplete="tel" placeholder="+971 50 000 0000"><em class="err" id="e-phone" role="alert"></em></label>' +
        fieldHTML('addr1', 'Address', 'autocomplete="address-line1"', true) + fieldHTML('addr2', 'Apartment, building (optional)', 'autocomplete="address-line2"', true) +
        fieldHTML('area', 'Area', 'autocomplete="address-level2"') +
        '<label class="field"><span>Emirate</span><select id="emirate" autocomplete="address-level1"><option value="">Select an emirate</option>' + EMIRATES.map(e => '<option>' + e + '</option>').join('') + '</select><em class="err" id="e-emirate" role="alert"></em></label>' +
        '<div class="field full"><span>Country</span><div class="static-field">United Arab Emirates</div></div>' +
      '</div><div class="step-actions"><button class="btn btn--solid" type="submit">Continue to delivery method</button><a class="link" href="cart.html">Back to bag</a></div></form>' +
      /* step 2 */
      '<form class="step" id="step-2" hidden novalidate><h2 tabindex="-1">Delivery method</h2><div id="methods"></div>' +
        '<div class="step-actions"><button class="btn btn--solid" type="submit">Continue to payment</button><button class="link" type="button" data-back="1">Back</button></div></form>' +
      /* step 3 */
      '<form class="step" id="step-3" hidden novalidate><h2 tabindex="-1">Payment</h2><p class="demo-note" role="note">Demo only. No payment is taken.</p>' +
        '<div class="recap" id="recap"></div><div class="form-grid">' +
        fieldHTML('card-name', 'Name on card', 'autocomplete="cc-name"', true) +
        fieldHTML('card-num', 'Card number', 'inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000"', true) +
        fieldHTML('card-exp', 'Expiry', 'inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY"') +
        fieldHTML('card-cvc', 'Security code', 'inputmode="numeric" autocomplete="cc-csc" placeholder="123"') +
        '</div><div class="step-actions"><button class="btn btn--solid" type="submit" id="place">Place order</button><button class="link" type="button" data-back="2">Back</button></div></form>' +
    '</div><aside class="summary" id="co-summary" aria-label="Order summary"></aside></div>';

  /* ---- order summary (side) ---- */
  function figures() {
    const t = Cart.totals(), m = METHODS[state.method];
    const fee = state.method === 'standard' ? t.delivery : m.fee;
    const total = t.subtotal - t.discount + fee;
    return { t: t, fee: fee, total: total, vat: total * 0.05 / 1.05 };
  }
  function row(l, v, c) { return '<div class="sum-row ' + (c || '') + '"><dt>' + l + '</dt><dd>' + v + '</dd></div>'; }
  function renderSummary() {
    const f = figures(), ls = Cart.lines();
    $('#co-summary').innerHTML = '<h2>Your order</h2><ul class="co-lines">' + ls.map(l =>
      '<li><span>' + esc(l.name) + ' <small>' + esc(l.size) + ' × ' + l.qty + (l.engraving ? ' · Engraved ' + esc(l.engraving) : '') + (l.gift ? ' · Gift wrapped' : '') + '</small></span><span>' + formatPrice(l.total) + '</span></li>').join('') + '</ul>' +
      '<dl>' + row('Subtotal', formatPrice(f.t.subtotal)) + (f.t.discount ? row('Promo ' + esc(Cart.promo), '− ' + formatPrice(f.t.discount)) : '') +
      (Cart.sample ? row('Complimentary sample', esc(findProduct(Cart.sample).name)) : '') +
      row('Delivery', f.fee ? formatPrice(f.fee) : 'Complimentary') + row('Total', formatPrice(f.total), 'sum-row--total') + '</dl>' +
      '<p class="small">Includes ' + formatPrice(f.vat) + ' VAT (5%).</p>';
    $('#place').textContent = 'Place order · ' + formatPrice(f.total);
  }
  function renderMethods() {
    const t = Cart.totals();
    $('#methods').innerHTML = Object.keys(METHODS).map(function (k) {
      const m = METHODS[k], fee = k === 'standard' ? t.delivery : m.fee;
      return '<label class="method"><input type="radio" name="method" value="' + k + '"' + (state.method === k ? ' checked' : '') + '><span class="method-body"><strong>' + m.name + '</strong><span>' + m.note + '</span></span><span class="method-fee">' + (fee ? formatPrice(fee) : 'Complimentary') + '</span></label>';
    }).join('');
    $$('input[name="method"]', root).forEach(i => i.addEventListener('change', function () { state.method = i.value; renderSummary(); }));
  }

  /* ---- step switching + indicator ---- */
  function go(n, moved) {
    state.step = n;
    [1, 2, 3].forEach(i => { $('#step-' + i).hidden = i !== n; });
    $$('#steps li').forEach(function (li, i) {
      li.className = i + 1 === n ? 'is-current' : i + 1 < n ? 'is-done' : '';
      const b = $('button', li); b.disabled = !(i + 1 < n);
      if (i + 1 === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      b.onclick = () => go(i + 1, true);
    });
    if (n === 2) renderMethods();
    if (n === 3) $('#recap').innerHTML = '<strong>' + esc(info.first + ' ' + info.last) + '</strong><br>' + esc(info.addr1) + (info.addr2 ? ', ' + esc(info.addr2) : '') + ', ' + esc(info.area) + ', ' + esc(info.emirate) + '<br>' + METHODS[state.method].name;
    renderSummary();
    if (moved) {   // only move focus / scroll on real step changes, not the first load
      $('#step-' + n + ' h2').focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: UI.reduceMotion ? 'auto' : 'smooth' });
    }
  }
  $$('[data-back]', root).forEach(b => b.addEventListener('click', () => go(Number(b.dataset.back), true)));

  $('#step-1').addEventListener('submit', function (e) {
    e.preventDefault();
    const ok = validate({
      first: need('your first name'), last: need('your last name'),
      email: v => !v ? 'Please enter your email.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address.',
      phone: v => !v ? 'Please enter a mobile number.' : /^\+?[0-9 ]{8,15}$/.test(v) && v.replace(/\D/g, '').length >= 8 ? '' : 'Please enter a valid mobile number.',
      addr1: need('your address'), area: need('your area'), emirate: v => v ? '' : 'Please choose an emirate.'
    });
    if (!ok) return;
    ['first', 'last', 'email', 'phone', 'addr1', 'addr2', 'area', 'emirate'].forEach(id => { info[id] = $('#' + id).value.trim(); });
    go(2, true);
  });
  $('#step-2').addEventListener('submit', function (e) { e.preventDefault(); go(3, true); });

  /* ---- card fields: tidy as you type ---- */
  const num = $('#card-num'), exp = $('#card-exp'), cvc = $('#card-cvc');
  num.addEventListener('input', function () { num.value = num.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); });
  exp.addEventListener('input', function () {
    const d = exp.value.replace(/\D/g, '').slice(0, 4);
    exp.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  });
  cvc.addEventListener('input', function () { cvc.value = cvc.value.replace(/\D/g, '').slice(0, 4); });

  $('#step-3').addEventListener('submit', function (e) {
    e.preventDefault();
    const ok = validate({
      'card-name': need('the name on your card'),
      'card-num': v => v.replace(/\s/g, '').length >= 15 ? '' : 'Please enter a valid card number.',
      'card-exp': function (v) {
        const m = /^(\d{2})\/(\d{2})$/.exec(v);
        if (!m || m[1] < 1 || m[1] > 12) return 'Please enter the expiry as MM/YY.';
        const end = new Date(2000 + Number(m[2]), Number(m[1]), 1);        // first day after the expiry month
        return end > new Date() ? '' : 'This card has expired.';
      },
      'card-cvc': v => /^\d{3,4}$/.test(v) ? '' : 'Please enter the 3 or 4 digit code.'
    });
    if (!ok) return;
    // Build a record of the order WITHOUT any card details, then hand over to the confirmation page
    const f = figures();
    const order = {
      number: 'OR-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + String(Math.floor(1000 + Math.random() * 9000)),
      name: info.first, emirate: info.emirate, email: info.email, method: METHODS[state.method].name,
      lines: Cart.lines().map(l => ({ name: l.name, size: l.size, qty: l.qty, total: l.total, engraving: l.engraving, gift: l.gift })),
      promo: Cart.promo, sample: Cart.sample ? findProduct(Cart.sample).name : '',
      subtotal: f.t.subtotal, discount: f.t.discount, fee: f.fee, total: f.total, vat: f.vat
    };
    try { sessionStorage.setItem('orvelle.order.v1', JSON.stringify(order)); } catch (err) { /* ignore */ }
    window.location.href = 'confirmation.html';
  });

  go(1);
}

/* ==========================================================================
   CONFIRMATION — shows the order, then empties the bag
   ========================================================================== */
function initConfirmation() {
  const root = $('#confirm-root');
  let o = null;
  try { o = JSON.parse(sessionStorage.getItem('orvelle.order.v1')); } catch (e) { /* none */ }
  if (!o || !Array.isArray(o.lines)) {
    root.innerHTML = '<div class="empty-state"><p class="serif-lg">No recent order</p><p>Your orders will appear here after checkout.</p><a class="btn" href="shop.html">Shop the collection</a></div>';
    return;
  }
  const n = v => Number(v) || 0;
  const row = (l, v, c) => '<div class="sum-row ' + (c || '') + '"><dt>' + l + '</dt><dd>' + v + '</dd></div>';
  root.innerHTML =
    '<div class="confirm"><span class="eyebrow">Thank you, ' + esc(o.name) + '</span><h1>Your order is being prepared by hand</h1>' +
    '<p class="order-no">' + esc(o.number) + '</p>' +
    '<p class="measure-c">Each bottle is wrapped in the atelier before it leaves us. A confirmation will be sent to ' + esc(o.email) + '. ' + esc(o.method) + ' to ' + esc(o.emirate) + '.</p>' +
    '<div class="summary"><h2>Order summary</h2><ul class="co-lines">' + o.lines.map(l =>
      '<li><span>' + esc(l.name) + ' <small>' + esc(l.size) + ' × ' + n(l.qty) + (l.engraving ? ' · Engraved ' + esc(l.engraving) : '') + (l.gift ? ' · Gift wrapped' : '') + '</small></span><span>' + formatPrice(n(l.total)) + '</span></li>').join('') + '</ul><dl>' +
      row('Subtotal', formatPrice(n(o.subtotal))) + (n(o.discount) ? row('Promo ' + esc(o.promo), '− ' + formatPrice(n(o.discount))) : '') +
      (o.sample ? row('Complimentary sample', esc(o.sample)) : '') + row('Delivery', n(o.fee) ? formatPrice(n(o.fee)) : 'Complimentary') +
      row('Total', formatPrice(n(o.total)), 'sum-row--total') + '</dl><p class="small">Includes ' + formatPrice(n(o.vat)) + ' VAT (5%). Demonstration order: no payment was taken.</p></div>' +
    '<p class="mt-5"><a class="btn" href="index.html">Return to the house</a></p></div>';
  if (!o.cleared) {
    Cart.clear();
    o.cleared = true;
    try { sessionStorage.setItem('orvelle.order.v1', JSON.stringify(o)); } catch (e) { /* ignore */ }
  }
}

/* ==========================================================================
   CONTACT — fake form, shows a thank-you
   ========================================================================== */
function initContact() {
  const form = $('#contact-form'), thanks = $('#contact-thanks');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const ok = validate({
      'c-name': need('your name'),
      'c-email': v => !v ? 'Please enter your email.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address.',
      'c-message': v => v.length >= 10 ? '' : 'Please write a short message.'
    });
    if (!ok) return;
    form.hidden = true; thanks.hidden = false; $('h2', thanks).focus();
  });
}

/* ==========================================================================
   START: run the init function that matches this page
   ========================================================================== */
(function () {
  const page = document.body.dataset.page;
  const pages = { home: initHome, shop: initShop, collection: initCollection, product: initProduct, cart: initCart,
    collectors: initCollectors, discovery: initDiscovery, checkout: initCheckout, confirmation: initConfirmation, contact: initContact };
  if (pages[page]) pages[page]();
  initNewsletter();
  Reveal.scan(document);
  initParallax();
})();
