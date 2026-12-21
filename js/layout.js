/* ==========================================================================
   layout.js — writes the shared header, menu, bag drawer and footer into
   every page, so they only exist in one place. Also: the intro curtain,
   page transitions, the header on scroll and the custom cursor.
   ========================================================================== */

const UI = (function () {

  /* ---- tiny helpers ---- */
  function esc(text) {
    return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function logo(extraClass) {
    return '<a class="logo ' + (extraClass || '') + '" href="index.html" aria-label="Maison Orvelle, home">' +
      '<span class="logo-word">Orvelle</span><span class="logo-tag">Maison de Parfum · 2009</span></a>';
  }

  const ICON_HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.7-7.5-10.3A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.6c0 5.6-7.5 10.3-7.5 10.3z"/></svg>';
  const ICON_BAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5h14l-1 11.5H6L5 8.5z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>';
  const ARROW = '<svg class="arrow" viewBox="0 0 18 8" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 4h17M13.5 .5 17 4l-3.5 3.5"/></svg>';

  /* ---- navigation ---- */
  const NAV_LEFT = [['Shop', 'shop.html'], ['Atelier', 'collection.html?range=atelier'], ['Héritage', 'collection.html?range=heritage'], ['Voyage', 'collection.html?range=voyage']];
  const NAV_RIGHT = [['Éditions Rares', 'collectors.html'], ['The House', 'about.html']];
  // [label, href, picture shown beside the menu]
  const MENU = [['The Collection', 'shop.html', 'ambre-dore'], ['Atelier', 'collection.html?range=atelier', 'oud-velours'],
    ['Héritage', 'collection.html?range=heritage', 'cuir-imperial'], ['Voyage', 'collection.html?range=voyage', 'mer-dor'],
    ['Éditions Rares', 'collectors.html', 'royal-oud-cristal'], ['Discovery Set', 'discovery.html', 'rose-eternelle'],
    ['The House', 'about.html', 'eid-dore-2026'], ['Boutiques', 'stores.html', 'sartorial'], ['Contact', 'contact.html', 'bois-sacre']];

  const here = (location.pathname.split('/').pop() || 'index.html') + location.search;
  function isHere(href) {
    return href.indexOf('?') > -1 ? here === href : here.split('?')[0] === href;
  }
  function links(list, cls) {
    return list.map(l => '<a class="' + cls + '" href="' + l[1] + '"' + (isHere(l[1]) ? ' aria-current="page"' : '') + '>' + l[0] + '</a>').join('');
  }

  /* ---- header + menu + drawer ---- */
  const headerHTML =
    '<a class="skip-link" href="#main">Skip to content</a>' +
    '<header class="site-header" id="site-header"><div class="header-inner">' +
      '<div class="header-left">' +
        '<button class="icon-btn burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>' +
        '<nav class="nav" aria-label="Primary">' + links(NAV_LEFT, 'nav-link') + '</nav>' +
      '</div>' +
      logo('logo--header') +
      '<div class="header-right">' +
        '<nav class="nav nav--right" aria-label="Secondary">' + links(NAV_RIGHT, 'nav-link') + '</nav>' +
        '<a class="icon-btn" href="shop.html?wishlist=1" aria-label="Wishlist">' + ICON_HEART + '<span class="dot" data-wish-dot hidden></span></a>' +
        '<a class="icon-btn bag" href="cart.html" aria-label="Shopping bag" data-bag>' + ICON_BAG + '<span class="badge" data-cart-count hidden>0</span></a>' +
      '</div>' +
    '</div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><div class="menu-grid">' +
      '<nav class="menu-nav" aria-label="Menu">' + MENU.map((l, i) =>
        '<a class="menu-link" style="--i:' + i + '" data-pic="' + i + '" href="' + l[1] + '"' + (isHere(l[1]) ? ' aria-current="page"' : '') + '><small>0' + (i + 1) + '</small>' + l[0] + '</a>').join('') + '</nav>' +
      '<div class="menu-visual" aria-hidden="true">' + MENU.map((l, i) => '<img src="img/p/' + l[2] + '-sm.webp" alt="" loading="lazy"' + (i === 0 ? ' class="on"' : '') + '>').join('') + '</div>' +
    '</div><p class="menu-foot">Composed in Grasse · Finished by hand in Dubai</p></div>' +
    '<div class="overlay" data-overlay></div>' +
    '<aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Shopping bag" aria-hidden="true">' +
      '<div class="drawer-head"><h2>Your Bag</h2><button class="icon-btn" type="button" data-close-drawer aria-label="Close bag"><span class="x"></span></button></div>' +
      '<div class="drawer-body" id="drawer-body"></div>' +
    '</aside>' +
    '<div class="curtain" aria-hidden="true"></div>';

  /* ---- footer ---- */
  const footerHTML =
    '<footer class="site-footer"><div class="container">' +
      '<div class="footer-top">' +
        '<div class="footer-news"><span class="eyebrow">Letters from the house</span><h2>New compositions, numbered editions, <em>quietly announced.</em></h2>' +
          '<form data-newsletter novalidate><label class="field"><span class="sr-only">Email address</span><input type="email" placeholder="Your email address" autocomplete="email"></label>' +
          '<button class="arrow-btn" type="submit" aria-label="Subscribe"><svg viewBox="0 0 18 8" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 4h17M13.5 .5 17 4l-3.5 3.5"/></svg></button></form>' +
          '<p class="msg" role="status"></p></div>' +
        '<div class="footer-cols">' +
          '<div><h3 class="footer-title">Collections</h3><ul>' +
            '<li><a href="collection.html?range=atelier">Atelier</a></li><li><a href="collection.html?range=heritage">Héritage</a></li>' +
            '<li><a href="collection.html?range=voyage">Voyage</a></li><li><a href="collectors.html">Les Éditions Rares</a></li>' +
            '<li><a href="discovery.html">Discovery Set</a></li></ul></div>' +
          '<div><h3 class="footer-title">Maison</h3><ul>' +
            '<li><a href="about.html">The House</a></li><li><a href="stores.html">Boutiques</a></li>' +
            '<li><a href="contact.html">Contact</a></li><li><a href="shop.html?wishlist=1">Wishlist</a></li></ul></div>' +
          '<div><h3 class="footer-title">Service</h3><ul class="footer-text">' +
            '<li>Complimentary delivery over AED 500</li><li>A sample with every order</li><li>Gift wrapping and engraving</li><li>Dubai · Paris</li></ul></div>' +
        '</div>' +
      '</div>' +
      '<p class="footer-mark" aria-hidden="true">Orvelle</p>' +
      '<div class="footer-bottom"><p>© 2026 Maison Orvelle. All rights reserved.</p>' +
        '<p>A demonstration site. No payment is taken.</p></div>' +
    '</div></footer>';

  document.body.insertAdjacentHTML('afterbegin', headerHTML);
  document.body.insertAdjacentHTML('beforeend', footerHTML);

  const header = document.getElementById('site-header');
  const drawer = document.getElementById('drawer');
  const menu = document.getElementById('menu');
  const overlay = document.querySelector('[data-overlay]');
  const burger = document.querySelector('.burger');
  const bag = document.querySelector('[data-bag]');
  let lastFocus = null;

  /* ---- intro curtain: once per visit, on the home page ---- */
  function ready() { document.documentElement.classList.add('is-ready'); }
  (function intro() {
    let seen = true;
    try { seen = sessionStorage.getItem('orvelle.intro') === '1'; sessionStorage.setItem('orvelle.intro', '1'); } catch (e) { /* ignore */ }
    if (document.body.dataset.page !== 'home' || seen || reduceMotion) {
      // arriving from another page of the site: lift the curtain we left on
      if (!reduceMotion && document.referrer && new URL(document.referrer, location.href).origin === location.origin) document.body.classList.add('is-arriving');
      requestAnimationFrame(ready);
      return;
    }
    const word = 'Orvelle'.split('').map((c, i) => '<span style="--i:' + i + '">' + c + '</span>').join('');
    document.body.insertAdjacentHTML('beforeend', '<div class="intro" aria-hidden="true"><div class="intro-inner"><div class="intro-word">' + word +
      '</div><div class="intro-line"></div><p class="intro-sub">Maison de Parfum</p></div></div>');
    const el = document.querySelector('.intro');
    setTimeout(function () { el.classList.add('done'); setTimeout(ready, 350); }, 1700);
    setTimeout(function () { el.remove(); }, 3000);
  })();

  /* ---- shared markup for one bag line (used by the drawer and the cart page) ---- */
  function lineHTML(l) {
    const extra = [];
    if (l.engraving) extra.push('Engraved: ' + esc(l.engraving));
    if (l.gift) extra.push('Gift wrapped');
    if (l.picks.length) extra.push(l.picks.map(id => esc(findProduct(id).name)).join(', '));
    const key = esc(l.key);
    return '<li class="line">' +
      '<a class="line-thumb" href="' + l.href + '" tabindex="-1" aria-hidden="true">' + productImage(l.product, { size: 'sm', alt: '', sizes: '110px' }) + '</a>' +
      '<div class="line-info"><p class="eyebrow-sm">' + esc(l.range) + '</p>' +
        '<a class="line-name" href="' + l.href + '">' + esc(l.name) + '</a>' +
        '<p class="line-meta">' + esc(l.size) + '</p>' +
        (extra.length ? '<p class="line-meta">' + extra.join(' · ') + '</p>' : '') +
        '<button class="link-btn" type="button" data-act="remove" data-key="' + key + '">Remove</button></div>' +
      '<div class="stepper" role="group" aria-label="Quantity for ' + esc(l.name) + '">' +
        '<button type="button" data-act="dec" data-key="' + key + '" aria-label="Decrease quantity"' + (l.qty <= 1 ? ' disabled' : '') + '>−</button>' +
        '<span aria-live="polite">' + l.qty + '</span>' +
        '<button type="button" data-act="inc" data-key="' + key + '" aria-label="Increase quantity"' + (l.qty >= Cart.MAX_QTY ? ' disabled' : '') + '>+</button></div>' +
      '<p class="line-price">' + formatPrice(l.total) + '</p></li>';
  }

  /* Free-delivery progress bar markup (drawer + cart page) */
  function progressHTML(t) {
    const msg = t.count === 0 ? 'Complimentary delivery on orders over ' + formatPrice(Cart.FREE_DELIVERY_OVER)
      : t.freeDelivery ? 'Your order qualifies for complimentary delivery'
      : 'You are ' + formatPrice(t.remaining) + ' away from complimentary delivery';
    return '<div class="progress"><p>' + msg + '</p><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
      Math.round(t.progress * 100) + '" aria-label="Progress towards free delivery"><i style="width:' + (t.progress * 100) + '%"></i></div></div>';
  }

  /* ---- drawer content ---- */
  function renderDrawer() {
    const body = document.getElementById('drawer-body');
    const ls = Cart.lines(), t = Cart.totals();
    if (!ls.length) {
      body.innerHTML = '<div class="empty"><p class="serif-lg">Your bag is empty</p><p>Nothing has been chosen yet.</p>' +
        '<a class="btn" href="shop.html">Shop the collection</a></div>';
      return;
    }
    body.innerHTML = '<div class="drawer-scroll">' + progressHTML(t) + '<ul class="lines lines--compact">' + ls.map(lineHTML).join('') + '</ul></div>' +
      '<div class="drawer-foot"><div class="row"><span>Subtotal</span><span>' + formatPrice(t.subtotal) + '</span></div>' +
      '<p class="small">Delivery and promo codes are applied in your bag.</p>' +
      '<a class="btn btn--block btn--solid" href="checkout.html">Checkout ' + ARROW + '</a>' +
      '<a class="btn btn--block" href="cart.html">View bag</a></div>';
  }

  /* ---- header badge ---- */
  function renderBadge() {
    const n = Cart.count();
    const badge = document.querySelector('[data-cart-count]');
    badge.textContent = n;
    badge.hidden = n === 0;
    bag.setAttribute('aria-label', 'Shopping bag, ' + n + (n === 1 ? ' item' : ' items'));
    document.querySelector('[data-wish-dot]').hidden = Cart.Wish.list().length === 0;
  }

  /* ---- open / close ---- */
  function lockScroll(on) {
    document.documentElement.classList.toggle('no-scroll', on);
    ['main', 'footer.site-footer'].forEach(sel => { const el = document.querySelector(sel); if (el) el.inert = on; });
  }
  function anyOpen() { return drawer.classList.contains('open') || menu.classList.contains('open'); }

  function openDrawer() {
    closeMenu(true);
    lastFocus = document.activeElement;
    renderDrawer();
    drawer.classList.add('open'); overlay.classList.add('show');
    drawer.setAttribute('aria-hidden', 'false'); lockScroll(true);
    header.classList.remove('is-hidden');
    setTimeout(() => drawer.querySelector('[data-close-drawer]').focus(), 50);
  }
  function closeDrawer() {
    if (!drawer.classList.contains('open')) return;
    drawer.classList.remove('open'); overlay.classList.remove('show');
    drawer.setAttribute('aria-hidden', 'true'); lockScroll(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function openMenu() {
    closeDrawer();
    menu.classList.add('open'); overlay.classList.add('show');
    burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Close menu');
    menu.setAttribute('aria-hidden', 'false'); lockScroll(true);
    header.classList.add('menu-open');
    setTimeout(() => { const first = menu.querySelector('a'); if (first) first.focus({ preventScroll: true }); }, 400);
  }
  function closeMenu(quiet) {
    if (!menu.classList.contains('open')) return;
    menu.classList.remove('open');
    if (!quiet) overlay.classList.remove('show');
    burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu');
    menu.setAttribute('aria-hidden', 'true'); if (!quiet) lockScroll(false);
    header.classList.remove('menu-open');
    if (!quiet) burger.focus();
  }

  // the menu picture follows the hovered link
  const pics = menu.querySelectorAll('.menu-visual img');
  menu.querySelectorAll('[data-pic]').forEach(function (a) {
    const show = () => pics.forEach((img, i) => img.classList.toggle('on', i === Number(a.dataset.pic)));
    a.addEventListener('mouseenter', show); a.addEventListener('focus', show);
  });

  burger.addEventListener('click', () => menu.classList.contains('open') ? closeMenu() : openMenu());
  overlay.addEventListener('click', () => { closeDrawer(); closeMenu(); });
  document.querySelector('[data-close-drawer]').addEventListener('click', closeDrawer);

  // Bag icon opens the drawer, except on pages that already show the bag
  bag.addEventListener('click', function (e) {
    if (document.body.dataset.page === 'cart' || document.body.dataset.page === 'checkout') return;
    e.preventDefault(); openDrawer();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeDrawer(); if (menu.classList.contains('open')) closeMenu(); }
    if (e.key === 'Tab' && drawer.classList.contains('open')) {
      const f = drawer.querySelectorAll('a[href],button:not([disabled]),input,select');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---- quantity / remove buttons, anywhere on the page ---- */
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const key = btn.dataset.key;
    const line = Cart.lines().find(l => l.key === key);
    if (!line) return;
    if (btn.dataset.act === 'remove') Cart.remove(key);
    if (btn.dataset.act === 'inc') Cart.setQty(key, line.qty + 1);
    if (btn.dataset.act === 'dec') Cart.setQty(key, line.qty - 1);
  });

  /* ---- react to cart changes ---- */
  window.addEventListener('cart:change', function () { renderBadge(); if (drawer.classList.contains('open')) renderDrawer(); });
  window.addEventListener('wish:change', renderBadge);
  window.addEventListener('cart:added', function () {
    bag.classList.remove('pulse'); void bag.offsetWidth; bag.classList.add('pulse');
    if (document.body.dataset.page !== 'cart') openDrawer();
  });
  renderBadge();

  /* ---- header: transparent at the top, frosted after, hides on scroll down ---- */
  let lastY = window.scrollY, ticking = false;
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-solid', y > 40);
    if (!anyOpen()) header.classList.toggle('is-hidden', y > lastY && y > 220);
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  /* ---- page transition: a dark curtain falls, the next page lifts it ---- */
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target || a.hasAttribute('download') || reduceMotion) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    document.body.classList.remove('is-arriving');
    document.body.classList.add('is-leaving');
    setTimeout(() => { location.href = url.href; }, 560);
  });
  window.addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('is-leaving', 'is-arriving'); });

  /* ---- custom cursor over pictures: a soft disc that says "View" ---- */
  if (finePointer && !reduceMotion) {
    const cur = document.createElement('div');
    cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cur);
    let x = -200, y = -200, cx = x, cy = y, raf = 0;
    function loop() {
      cx += (x - cx) * .18; cy += (y - cy) * .18;
      cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      raf = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(loop) : 0;
    }
    document.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      const t = e.target.closest && e.target.closest('[data-cursor]');
      cur.classList.toggle('on', !!t);
      if (t) cur.textContent = t.dataset.cursor;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
  }

  return { esc: esc, lineHTML: lineHTML, progressHTML: progressHTML, openDrawer: openDrawer, reduceMotion: reduceMotion, logo: logo, ARROW: ARROW };
})();
