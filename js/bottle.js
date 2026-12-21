/* ==========================================================================
   bottle.js — draws every bottle as inline SVG.
   renderBottle(rangeId, { liquid, cap, engraving, vials }) returns SVG markup.

   All bottles share one 200 x 320 canvas so they line up in grids.
   Colours come from CSS variables (--liquid, --cap) set on the <svg>, and the
   shapes are styled by classes in style.css (.b-liquid, .b-cap ...).
   ========================================================================== */

(function () {
  let uid = 0; // makes gradient ids unique when many bottles are on one page

  /* Opening <svg> tag with the colour variables */
  function open(cls, label, v) {
    const vars = '--liquid:' + v.liquid + ';--cap:' + v.cap;
    return '<svg class="bottle bottle--' + cls + '" viewBox="0 0 200 320" style="' + vars +
      '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">';
  }

  /* A soft vertical glass sheen, reused by several bottles */
  function sheen(id) {
    return '<linearGradient id="' + id + '" x1="0" x2="1" y1="0" y2="0">' +
      '<stop offset="0" stop-color="#fff" stop-opacity=".16"/>' +
      '<stop offset=".3" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset=".72" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#fff" stop-opacity=".09"/></linearGradient>';
  }

  /* Liquid depth: darker at both edges and towards the bottom, so the colour reads as volume */
  function depth(id) {
    return '<linearGradient id="' + id + 'h" x1="0" x2="1" y1="0" y2="0">' +
      '<stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".18" stop-color="#000" stop-opacity=".06"/>' +
      '<stop offset=".34" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#000" stop-opacity="0"/>' +
      '<stop offset=".86" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".46"/></linearGradient>' +
      '<linearGradient id="' + id + 'v" x1="0" x2="0" y1="0" y2="1">' +
      '<stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset=".25" stop-color="#000" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>';
  }
  /* Polished metal: a bright band left of centre, dark on the right edge */
  function metal(id) {
    return '<linearGradient id="' + id + 'm" x1="0" x2="1" y1="0" y2="0">' +
      '<stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".22" stop-color="#fff" stop-opacity=".38"/>' +
      '<stop offset=".4" stop-color="#fff" stop-opacity=".04"/><stop offset=".78" stop-color="#000" stop-opacity=".12"/>' +
      '<stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>';
  }
  /* Draw one shape twice more on top of itself with the depth gradients */
  function shade(tag, attrs, id) {
    return '<' + tag + ' ' + attrs + ' fill="url(#' + id + 'h)"/><' + tag + ' ' + attrs + ' fill="url(#' + id + 'v)"/>';
  }
  function defs(g) { return '<defs>' + sheen(g) + depth(g) + metal(g) + '</defs>'; }

  /* Tiny deterministic random numbers, so decorative flecks never move */
  function seeded(seed) {
    let s = seed;
    return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }

  /* ---------- ATELIER: tall rectangular flacon, thick base, slim gold cap ---- */
  function atelier(v) {
    const g = 'sh' + (++uid);
    const liq = 'x="58" y="120" width="84" height="146"';
    return open('atelier', 'Atelier flacon', v) + defs(g) +
      // slim gold cap with a polished band, then a short dark neck
      '<rect class="b-cap" x="86" y="12" width="28" height="48" rx="1.2"/>' +
      '<rect x="86" y="12" width="28" height="48" rx="1.2" fill="url(#' + g + 'm)"/>' +
      '<rect x="86" y="52" width="28" height=".8" fill="#000" opacity=".35"/>' +
      '<rect class="b-cap-dark" x="91" y="60" width="18" height="11"/>' +
      // glass body: faint tint so the empty headspace reads as glass, not a black band
      '<rect class="b-glass" x="50" y="70" width="100" height="232" rx="5"/>' +
      '<rect class="b-inner" x="58" y="78" width="84" height="188" rx="1.5"/>' +
      // liquid with depth and a soft meniscus
      '<rect class="b-liquid" ' + liq + '/>' + shade('rect', liq, g) +
      '<path d="M58 120Q100 124 142 120V122.5Q100 126.5 58 122.5Z" fill="#fff" opacity=".28"/>' +
      '<rect class="shimmer" x="66" y="128" width="12" height="132" fill="#fff" opacity="0"/>' +
      // thick base: refracts a little of the liquid colour
      '<rect class="b-liquid" x="52" y="266" width="96" height="34" rx="3" opacity=".22"/>' +
      '<rect x="52" y="266" width="96" height="34" rx="3" fill="url(#' + g + 'h)"/>' +
      '<rect x="56" y="266" width="88" height=".8" fill="#fff" opacity=".35"/>' +
      '<rect x="60" y="296" width="80" height=".6" fill="#fff" opacity=".18"/>' +
      // label
      '<rect class="b-label" x="75" y="168" width="50" height="66"/>' +
      '<text class="b-text" x="100" y="194" text-anchor="middle" font-size="7.5">ORVELLE</text>' +
      '<rect class="b-accent" x="91" y="203" width="18" height=".7"/>' +
      '<text class="b-text-sm" x="100" y="217" text-anchor="middle" font-size="4.4">ATELIER</text>' +
      // glass highlights: long left reflection, thin right edge, shoulder glint
      '<rect x="54" y="78" width="4.5" height="216" rx="2.2" fill="#fff" opacity=".2"/>' +
      '<rect x="61" y="84" width="1.2" height="176" fill="#fff" opacity=".12"/>' +
      '<rect x="141" y="90" width="2" height="172" fill="#fff" opacity=".1"/>' +
      '<rect x="56" y="72.5" width="88" height=".8" fill="#fff" opacity=".3"/>' +
      '<rect x="50" y="70" width="100" height="232" rx="5" fill="url(#' + g + ')"/>' +
      '</svg>';
  }

  /* ---------- HÉRITAGE: slim cylinder, heavy metal collar, flat cap ---------- */
  function heritage(v) {
    const g = 'sh' + (++uid);
    let brushed = '';
    for (let i = 0; i < 10; i++) brushed += '<rect x="' + (79 + i * 4.6).toFixed(1) + '" y="15" width=".5" height="26" fill="#fff" opacity=".1"/>';
    let rings = '';
    for (let i = 0; i < 7; i++) rings += '<rect x="70" y="' + (46 + i * 3.8).toFixed(1) + '" width="60" height=".5" fill="#000" opacity=".18"/>';
    const body = 'M70 72H130V286Q130 302 114 302H86Q70 302 70 286Z';
    const liquid = 'd="M76 110H124V284Q124 296 112 296H88Q76 296 76 284Z"';
    return open('heritage', 'Héritage flacon', v) + defs(g) +
      // flat cap, brushed, with a bevelled top edge
      '<rect class="b-cap" x="76" y="14" width="48" height="28" rx="2.5"/>' + brushed +
      '<rect x="76" y="14" width="48" height="28" rx="2.5" fill="url(#' + g + 'm)"/>' +
      '<rect x="77" y="14.5" width="46" height="1" fill="#fff" opacity=".35"/>' +
      // heavy collar, machined rings
      '<rect class="b-collar" x="70" y="42" width="60" height="30" rx="1.5"/>' + rings +
      '<rect x="70" y="42" width="60" height="30" rx="1.5" fill="url(#' + g + 'm)"/>' +
      '<rect x="70" y="42" width="60" height="1" fill="#000" opacity=".45"/>' +
      '<rect x="70" y="71" width="60" height="1" fill="#000" opacity=".45"/>' +
      // glass cylinder and liquid
      '<path class="b-glass" d="' + body + '"/>' +
      '<path class="b-inner" d="M75 76H125V284Q125 297 112 297H88Q75 297 75 284Z"/>' +
      '<path class="b-liquid" ' + liquid + '/>' + shade('path', liquid, g) +
      '<path d="M76 110Q100 113 124 110V112.5Q100 115.5 76 112.5Z" fill="#fff" opacity=".28"/>' +
      '<rect class="shimmer" x="82" y="120" width="9" height="160" fill="#fff" opacity="0"/>' +
      // vertical label: thin gold rules and the house name, set like a tailor's tag
      '<rect class="b-accent" x="89" y="152" width="22" height=".7"/>' +
      '<text class="b-text" transform="translate(102.6 201) rotate(-90)" text-anchor="middle" font-size="7.2">ORVELLE</text>' +
      '<rect class="b-accent" x="89" y="250" width="22" height=".7"/>' +
      // highlights
      '<rect x="73.5" y="80" width="4" height="208" rx="2" fill="#fff" opacity=".22"/>' +
      '<rect x="124" y="94" width="1.6" height="184" fill="#fff" opacity=".12"/>' +
      '<path d="' + body + '" fill="url(#' + g + ')"/>' +
      '</svg>';
  }

  /* ---------- VOYAGE: rounded flacon resting in a trunk-style case ---------- */
  function voyage(v) {
    const g = 'sh' + (++uid);
    const engr = (v.engraving || '').replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3);
    const liquid = 'x="59" y="100" width="82" height="106" rx="14"';
    return open('voyage', 'Voyage flacon in its travel case', v) + defs(g) +
      // cap + neck
      '<rect class="b-cap" x="88" y="28" width="24" height="24" rx="2"/>' +
      '<rect x="88" y="28" width="24" height="24" rx="2" fill="url(#' + g + 'm)"/>' +
      '<rect class="b-cap-dark" x="93" y="52" width="14" height="12"/>' +
      // rounded-square bottle; its base sits inside the case
      '<rect class="b-glass" x="52" y="62" width="96" height="150" rx="20"/>' +
      '<rect class="b-inner" x="57" y="68" width="86" height="140" rx="16"/>' +
      '<rect class="b-liquid" ' + liquid + '/>' + shade('rect', liquid, g) +
      '<rect x="66" y="100" width="68" height="1.5" fill="#fff" opacity=".32"/>' +
      '<rect class="shimmer" x="66" y="108" width="11" height="66" fill="#fff" opacity="0"/>' +
      '<rect x="57" y="72" width="4.5" height="100" rx="2.2" fill="#fff" opacity=".2"/>' +
      '<rect x="138" y="84" width="1.6" height="80" fill="#fff" opacity=".12"/>' +
      '<path d="M66 64.5H134" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/>' +
      '<rect x="52" y="62" width="96" height="150" rx="20" fill="url(#' + g + ')"/>' +
      // trunk-style case
      '<rect class="b-case" x="22" y="180" width="156" height="126" rx="6"/>' +
      '<rect x="22" y="180" width="156" height="126" rx="6" fill="url(#' + g + 'v)"/>' +
      '<rect x="22" y="180" width="156" height="9" rx="3" fill="#000" opacity=".35"/>' +
      '<rect class="b-case-line" x="22.5" y="180.5" width="155" height="125" rx="6"/>' +
      '<rect class="b-strap" x="46" y="189" width="9" height="117"/>' +
      '<rect class="b-strap" x="145" y="189" width="9" height="117"/>' +
      '<rect class="b-brass" x="22" y="180" width="15" height="15" rx="3"/>' +
      '<rect class="b-brass" x="163" y="180" width="15" height="15" rx="3"/>' +
      '<rect class="b-brass" x="22" y="291" width="15" height="15" rx="3"/>' +
      '<rect class="b-brass" x="163" y="291" width="15" height="15" rx="3"/>' +
      // clasp
      '<rect class="b-cap" x="89" y="176" width="22" height="30" rx="3"/>' +
      '<rect x="89" y="176" width="22" height="30" rx="3" fill="url(#' + g + 'm)"/>' +
      '<circle cx="100" cy="188" r="2.8" fill="#000" opacity=".55"/>' +
      '<rect x="99.1" y="188" width="1.8" height="8" fill="#000" opacity=".55"/>' +
      // monogram plate: the initials are engraved here, so they read on any liquid
      '<rect class="b-plate" x="72" y="232" width="56" height="36" rx="2"/>' +
      '<text class="b-text-sm" x="100" y="242.5" text-anchor="middle" font-size="4.2">ORVELLE · VOYAGE</text>' +
      '<text class="b-engrave" x="100" y="261" text-anchor="middle" font-size="15">' + engr + '</text>' +
      '</svg>';
  }

  /* ---------- ROYAL OUD CRISTAL: faceted hand-cut crystal ---------- */
  function royal(v) {
    const g = 'sh' + (++uid);
    const outer = [[70, 70], [130, 70], [158, 100], [158, 270], [140, 302], [60, 302], [42, 270], [42, 100]];
    const inner = [[76, 120], [124, 120], [144, 140], [144, 262], [130, 284], [70, 284], [56, 262], [56, 140]];
    const pts = a => a.map(p => p.join(',')).join(' ');
    let facets = '';
    for (let i = 0; i < 8; i++) {
      facets += '<line x1="' + outer[i][0] + '" y1="' + outer[i][1] + '" x2="' + inner[i][0] + '" y2="' + inner[i][1] + '" stroke="#fff" stroke-opacity=".28" stroke-width=".7"/>';
    }
    return open('royal', 'Royal Oud Cristal, hand-cut crystal bottle', v) + defs(g) +
      // ornate 24k cap
      // faceted 24k stopper
      '<polygon class="b-cap" points="88,10 112,10 122,27 112,46 88,46 78,27"/>' +
      '<polygon points="88,10 100,27 78,27" fill="#fff" opacity=".3"/>' +
      '<polygon points="112,10 122,27 100,27" fill="#000" opacity=".12"/>' +
      '<polygon points="78,27 100,27 88,46" fill="#000" opacity=".08"/>' +
      '<polygon points="122,27 112,46 100,27" fill="#000" opacity=".3"/>' +
      '<polyline points="88,10 100,27 112,10 M78,27 L122,27 M88,46 L100,27 L112,46" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".5"/>' +
      '<rect class="b-cap" x="84" y="48" width="32" height="10" rx="1"/>' +
      '<rect x="84" y="48" width="32" height="10" rx="1" fill="url(#' + g + 'm)"/>' +
      '<rect class="b-cap-dark" x="90" y="58" width="20" height="13"/>' +
      // crystal body
      '<polygon class="b-glass" points="' + pts(outer) + '"/>' +
      '<polygon class="b-liquid" points="' + pts(inner) + '"/>' + shade('polygon', 'points="' + pts(inner) + '"', g) + facets +
      '<polygon points="' + pts(inner) + '" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".7"/>' +
      '<rect class="shimmer" x="62" y="140" width="12" height="120" fill="#fff" opacity="0"/>' +
      // plaque
      '<rect class="b-label" x="80" y="186" width="40" height="52"/>' +
      '<text class="b-text" x="100" y="206" text-anchor="middle" font-size="6.4">ORVELLE</text>' +
      '<rect class="b-accent" x="90" y="214" width="20" height=".8"/>' +
      '<text class="b-text-sm" x="100" y="226" text-anchor="middle" font-size="4.2">N° 01 / 99</text>' +
      '<polygon points="' + pts(outer) + '" fill="url(#' + g + ')"/>' +
      '</svg>';
  }

  /* ---------- EID DORÉ 2026: amber glass with gold-leaf flecks ---------- */
  function eid(v) {
    const g = 'sh' + (++uid);
    const rnd = seeded(7);
    let flecks = '';
    for (let i = 0; i < 26; i++) {
      const x = 58 + rnd() * 84, y = 112 + rnd() * 168, s = 1.4 + rnd() * 2.6, r = Math.round(rnd() * 80);
      flecks += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + s.toFixed(1) + '" height="' + (s * .8).toFixed(1) +
        '" fill="#e6cf92" opacity="' + (0.55 + rnd() * .4).toFixed(2) + '" transform="rotate(' + r + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
    }
    const body = 'M62 80H138Q158 80 158 100V282Q158 302 138 302H62Q42 302 42 282V100Q42 80 62 80Z';
    return open('eid', 'Eid Doré 2026, amber bottle with gold-leaf flecks', v) + defs(g) +
      '<path class="b-cap" d="M80 62V34Q80 12 100 12Q120 12 120 34V62Z"/>' +
      '<path d="M80 62V34Q80 12 100 12Q120 12 120 34V62Z" fill="url(#' + g + 'm)"/>' +
      '<rect class="b-hl" x="86" y="22" width="3" height="38" opacity=".35"/>' +
      '<rect class="b-cap-dark" x="88" y="62" width="24" height="18"/>' +
      '<path class="b-glass" d="' + body + '"/>' +
      '<path class="b-liquid" d="M50 112H150V282Q150 294 138 294H62Q50 294 50 282Z"/>' + shade('path', 'd="M50 112H150V282Q150 294 138 294H62Q50 294 50 282Z"', g) +
      '<rect x="50" y="112" width="100" height="1.5" fill="#fff" opacity=".35"/>' + flecks +
      '<rect class="shimmer" x="58" y="120" width="12" height="160" fill="#fff" opacity="0"/>' +
      // crescent label
      '<circle cx="100" cy="200" r="25" fill="#0c0b0a" opacity=".62"/><circle class="b-ring" cx="100" cy="200" r="25"/>' +
      // crescent = a gold disc with a smaller offset disc masked out
      '<mask id="' + g + 'c"><rect x="60" y="160" width="80" height="80" fill="#fff"/><circle cx="101" cy="196" r="12.5" fill="#000"/></mask>' +
      '<circle class="b-crescent" cx="96" cy="200" r="14" mask="url(#' + g + 'c)"/>' +
      '<polygon class="b-crescent" points="112,192 113.4,195.6 117.2,195.9 114.3,198.3 115.2,202 112,200 108.8,202 109.7,198.3 106.8,195.9 110.6,195.6"/>' +
      '<rect x="68" y="236" width="64" height="13" fill="#0c0b0a" opacity=".62"/>' +
      '<text class="b-text-sm" x="100" y="244.6" text-anchor="middle" font-size="4.6">EID DORÉ · 2026</text>' +
      '<path d="' + body + '" fill="url(#' + g + ')"/>' +
      '<rect x="48" y="90" width="5" height="198" rx="2.5" fill="#fff" opacity=".14"/>' +
      '</svg>';
  }

  /* ---------- SOLSTICE ARGENT: frosted silver, with a clear window ---------- */
  function solstice(v) {
    const g = 'sh' + (++uid);
    const rnd = seeded(31);
    let frost = '';
    for (let i = 0; i < 70; i++) {
      frost += '<circle cx="' + (52 + rnd() * 96).toFixed(1) + '" cy="' + (78 + rnd() * 220).toFixed(1) + '" r="' + (0.4 + rnd() * .9).toFixed(2) + '" fill="#fff" opacity="' + (0.2 + rnd() * .35).toFixed(2) + '"/>';
    }
    // a small six-armed snowflake below the window
    let flake = '';
    for (let i = 0; i < 3; i++) flake += '<line x1="100" y1="232" x2="100" y2="260" transform="rotate(' + (i * 60) + ' 100 246)" class="b-flake"/>';
    return open('solstice', 'Solstice Argent, frosted silver bottle', v) + defs(g) +
      '<rect class="b-cap" x="80" y="14" width="40" height="52" rx="3"/>' +
      '<rect x="80" y="14" width="40" height="52" rx="3" fill="url(#' + g + 'm)"/>' +
      '<rect x="80" y="54" width="40" height="1" fill="#000" opacity=".25"/>' +
      '<rect class="b-cap-dark" x="90" y="66" width="20" height="10"/>' +
      '<rect class="b-frost" x="48" y="74" width="104" height="228" rx="8"/>' +
      '<rect x="48" y="74" width="104" height="228" rx="8" fill="url(#' + g + 'h)" opacity=".6"/>' + frost +
      // clear window showing the liquid
      '<rect x="93" y="98" width="14" height="116" rx="7" fill="#1a1d21" opacity=".55"/>' +
      '<rect class="b-liquid" x="95" y="132" width="10" height="80" rx="5"/>' +
      '<rect x="95" y="132" width="10" height="1.2" fill="#fff" opacity=".6"/>' +
      '<rect x="93" y="98" width="14" height="116" rx="7" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/>' +
      '<rect class="shimmer" x="96.5" y="136" width="2.5" height="72" fill="#fff" opacity="0"/>' + flake +
      '<text class="b-text-sm b-dark" x="100" y="282" text-anchor="middle" font-size="5">SOLSTICE ARGENT</text>' +
      '<rect x="53" y="80" width="5" height="216" rx="2.5" fill="#fff" opacity=".42"/>' +
      '<rect x="48" y="74" width="104" height="228" rx="8" fill="url(#' + g + ')"/>' +
      '</svg>';
  }

  /* ---------- A leather case holding small vials (Coffret + Discovery) ---------- */
  function vialCase(v, cls, label, title, count) {
    const colors = (v.vials && v.vials.length) ? v.vials : [v.liquid];
    const vw = count === 5 ? 22 : 26, gap = 8;
    const total = count * vw + (count - 1) * gap, x0 = (200 - total) / 2;
    let vials = '';
    for (let i = 0; i < count; i++) {
      const x = x0 + i * (vw + gap), c = colors[i % colors.length];
      vials +=
        '<rect class="b-cap" x="' + (x + vw / 2 - 6) + '" y="178" width="12" height="14" rx="1"/>' +
        '<rect class="b-glass" x="' + x + '" y="192" width="' + vw + '" height="74" rx="3"/>' +
        '<rect x="' + (x + 3) + '" y="210" width="' + (vw - 6) + '" height="52" rx="1.5" fill="' + c + '"/>' +
        '<rect x="' + (x + 3) + '" y="210" width="' + (vw - 6) + '" height="1.2" fill="#fff" opacity=".35"/>' +
        '<rect x="' + (x + 3) + '" y="196" width="2" height="62" fill="#fff" opacity=".2"/>';
    }
    return open(cls, label, v) +
      // open lid (lining)
      '<rect class="b-case" x="22" y="34" width="156" height="88" rx="6"/>' +
      '<rect class="b-stitch" x="30" y="42" width="140" height="72" rx="3"/>' +
      '<g class="b-emblem" transform="translate(91 54) scale(.55)">' +
        '<circle cx="16" cy="14" r="10"/><line x1="16" y1="4" x2="16" y2="30"/><polygon points="16,30 19,34 16,38 13,34"/></g>' +
      '<text class="b-text" x="100" y="100" text-anchor="middle" font-size="9">' + title + '</text>' +
      // base tray with vials
      '<rect class="b-case" x="14" y="134" width="172" height="162" rx="6"/>' +
      '<rect class="b-tray" x="24" y="148" width="152" height="136" rx="3"/>' + vials +
      '<rect class="b-stitch" x="19" y="139" width="162" height="152" rx="4"/>' +
      '<rect class="b-cap" x="90" y="128" width="20" height="14" rx="2"/>' +
      '</svg>';
  }

  /* ---------- PUBLIC ENTRY POINT ---------- */
  const ATELIER_VIALS = ['#b9792b', '#5a1824', '#1c2a22', '#b57a82'];

  window.renderBottle = function (rangeId, colors) {
    const v = Object.assign({ liquid: '#b9792b', cap: '#b89a5e' }, colors || {});
    switch (rangeId) {
      case 'heritage': return heritage(v);
      case 'voyage': return voyage(v);
      case 'royal-oud-cristal': return royal(v);
      case 'eid-dore-2026': return eid(v);
      case 'solstice-argent': return solstice(v);
      case 'coffret-atelier': v.vials = ATELIER_VIALS; return vialCase(v, 'coffret', 'Le Coffret Atelier, four travel flacons in a leather case', 'COFFRET ATELIER', 4);
      case 'discovery': v.vials = v.vials || ['#b9792b', '#5a1824', '#3d4f66', '#8b9a6b', '#b57a82']; return vialCase(v, 'discovery', 'Discovery Set, five vials in a box', 'DISCOVERY', 5);
      default: return atelier(v);
    }
  };

  /* Convenience: draw the bottle that belongs to a product object */
  window.bottleFor = function (p, extra) {
    const id = p.bottle || p.range;
    const cap = p.cap || RANGE_CAPS[p.range] || '#b89a5e';
    return window.renderBottle(id, Object.assign({ liquid: p.liquid, cap: cap }, extra || {}));
  };
})();
