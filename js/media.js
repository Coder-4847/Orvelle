/* ==========================================================================
   media.js — product photography. Every sellable piece has a 3:4 studio
   photograph in img/p/<id>.webp (864×1152) and a small copy, <id>-sm.webp.
   ========================================================================== */

/* Path of a product photo. size: 'sm' for thumbnails, anything else for full */
function photoSrc(p, size) {
  return 'img/p/' + p.id + (size === 'sm' ? '-sm' : '') + '.webp';
}

/* An <img> for a product. opts: { size, alt, eager, cls } */
function productImage(p, opts) {
  opts = opts || {};
  if (p.id === DISCOVERY.id) return '<span class="thumb-set">Discovery<br>Set</span>';
  const alt = opts.alt === '' ? '' : (opts.alt || p.name + ', ' + rangeName(p) + ' eau de parfum');
  const full = photoSrc(p), sm = photoSrc(p, 'sm');
  const srcset = sm + ' 432w, ' + full + ' 864w';
  return '<img src="' + (opts.size === 'sm' ? sm : full) + '" srcset="' + srcset + '" sizes="' + (opts.sizes || '(min-width: 900px) 30vw, 50vw') + '"' +
    ' width="864" height="1152" alt="' + alt.replace(/"/g, '&quot;') + '"' +
    (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"' + (opts.cls ? ' class="' + opts.cls + '"' : '') + '>';
}
