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

  /* Tiny deterministic random numbers, so decorative flecks never move */
  function seeded(seed) {
    let s = seed;
    return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }

  /* ---------- ATELIER: tall rectangular flacon, thick base, slim gold cap ---- */
  function atelier(v) {
    const g = 'sh' + (++uid);
    return open('atelier', 'Atelier flacon', v) + '<defs>' + sheen(g) + '</defs>' +
      // cap + neck
      '<rect class="b-cap" x="85" y="12" width="30" height="48" rx="1.5"/>' +
      '<rect class="b-hl" x="89" y="12" width="3" height="48" opacity=".35"/>' +
      '<rect class="b-line" x="85" y="50" width="30" height="1"/>' +
      '<rect class="b-cap-dark" x="91" y="60" width="18" height="11"/>' +
      // glass body (outer) and cavity
      '<rect class="b-glass" x="50" y="70" width="100" height="232" rx="5"/>' +
      '<rect class="b-cavity" x="58" y="80" width="84" height="186"/>' +
      // liquid, surface highlight, shimmer
      '<rect class="b-liquid" x="58" y="122" width="84" height="144"/>' +
      '<rect x="58" y="122" width="84" height="1.5" fill="#fff" opacity=".35"/>' +
      '<rect class="shimmer" x="64" y="128" width="14" height="132" fill="#fff" opacity="0"/>' +
      // thick glass base
      '<rect x="50" y="266" width="100" height="36" rx="3" fill="#fff" opacity=".07"/>' +
      '<rect x="50" y="266" width="100" height="1" fill="#fff" opacity=".3"/>' +
      // label
      '<rect class="b-label" x="75" y="170" width="50" height="66"/>' +
      '<text class="b-text" x="100" y="196" text-anchor="middle" font-size="7.5">ORVELLE</text>' +
      '<rect class="b-accent" x="90" y="205" width="20" height=".8"/>' +
      '<text class="b-text-sm" x="100" y="219" text-anchor="middle" font-size="4.6">ATELIER</text>' +
      // glass highlights
      '<rect x="54" y="78" width="5" height="218" rx="2.5" fill="#fff" opacity=".15"/>' +
      '<rect x="140" y="92" width="2" height="168" fill="#fff" opacity=".1"/>' +
      '<rect x="50" y="70" width="100" height="232" rx="5" fill="url(#' + g + ')"/>' +
      '</svg>';
  }

  /* ---------- HÉRITAGE: slim cylinder, heavy metal collar, flat cap ---------- */
  function heritage(v) {
    const g = 'sh' + (++uid);
    let brushed = '';
    for (let i = 0; i < 7; i++) brushed += '<rect x="' + (80 + i * 6.6) + '" y="16" width=".6" height="26" fill="#fff" opacity=".12"/>';
    let rings = '';
    for (let i = 0; i < 6; i++) rings += '<rect x="70" y="' + (47 + i * 4.4) + '" width="60" height=".6" fill="#000" opacity=".16"/>';
    const body = 'M70 72H130V286Q130 302 114 302H86Q70 302 70 286Z';
    return open('heritage', 'Héritage flacon', v) + '<defs>' + sheen(g) + '</defs>' +
      // flat cap
      '<rect class="b-cap" x="76" y="14" width="48" height="28" rx="2.5"/>' + brushed +
      '<rect x="76" y="14" width="48" height="1.2" fill="#fff" opacity=".3"/>' +
      // heavy collar
      '<rect class="b-collar" x="70" y="42" width="60" height="30" rx="2"/>' + rings +
      '<rect x="70" y="42" width="60" height="1" fill="#000" opacity=".4"/>' +
      '<rect x="70" y="71" width="60" height="1" fill="#000" opacity=".4"/>' +
      '<rect x="74" y="43" width="4" height="28" fill="#fff" opacity=".14"/>' +
      // glass cylinder
      '<path class="b-glass" d="' + body + '"/>' +
      '<path class="b-liquid" d="M77 112H123V284Q123 295 112 295H88Q77 295 77 284Z"/>' +
      '<rect x="77" y="112" width="46" height="1.5" fill="#fff" opacity=".35"/>' +
      '<rect class="shimmer" x="83" y="120" width="10" height="160" fill="#fff" opacity="0"/>' +
      // vertical label
      '<rect class="b-accent" x="86" y="150" width="28" height=".8"/>' +
      '<text class="b-text" transform="translate(104 200) rotate(-90)" text-anchor="middle" font-size="7">HÉRITAGE</text>' +
      '<rect class="b-accent" x="86" y="246" width="28" height=".8"/>' +
      // highlights
      '<rect x="74" y="80" width="4" height="208" rx="2" fill="#fff" opacity=".17"/>' +
      '<rect x="123" y="96" width="2" height="180" fill="#fff" opacity=".1"/>' +
      '<path d="' + body + '" fill="url(#' + g + ')"/>' +
      '</svg>';
  }

  /* ---------- VOYAGE: rounded flacon resting in a trunk-style case ---------- */
  function voyage(v) {
    const g = 'sh' + (++uid);
    const engr = (v.engraving || '').replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3);
    return open('voyage', 'Voyage flacon in its travel case', v) + '<defs>' + sheen(g) + '</defs>' +
      // cap + neck
      '<rect class="b-cap" x="88" y="28" width="24" height="24" rx="2"/>' +
      '<rect class="b-hl" x="91" y="28" width="2.5" height="24" opacity=".35"/>' +
      '<rect class="b-cap-dark" x="93" y="52" width="14" height="12"/>' +
      // rounded-square bottle (its lower part sits inside the case)
      '<rect class="b-glass" x="52" y="62" width="96" height="150" rx="20"/>' +
      '<rect class="b-liquid" x="59" y="100" width="82" height="112" rx="14"/>' +
      '<rect x="64" y="100" width="72" height="1.5" fill="#fff" opacity=".35"/>' +
      '<rect class="shimmer" x="66" y="108" width="12" height="70" fill="#fff" opacity="0"/>' +
      '<text class="b-text-sm" x="100" y="124" text-anchor="middle" font-size="5">ORVELLE · VOYAGE</text>' +
      '<text class="b-engrave" x="100" y="158" text-anchor="middle" font-size="22">' + engr + '</text>' +
      '<rect x="58" y="72" width="5" height="100" rx="2.5" fill="#fff" opacity=".16"/>' +
      '<rect x="52" y="62" width="96" height="150" rx="20" fill="url(#' + g + ')"/>' +
      // trunk-style case
      '<rect class="b-case" x="22" y="180" width="156" height="126" rx="6"/>' +
      '<rect x="22" y="180" width="156" height="9" rx="3" fill="#000" opacity=".35"/>' +
      '<rect class="b-case-line" x="22.5" y="180.5" width="155" height="125" rx="6"/>' +
      '<rect class="b-strap" x="48" y="189" width="9" height="117"/>' +
      '<rect class="b-strap" x="143" y="189" width="9" height="117"/>' +
      '<rect class="b-brass" x="22" y="180" width="16" height="16" rx="3"/>' +
      '<rect class="b-brass" x="162" y="180" width="16" height="16" rx="3"/>' +
      '<rect class="b-brass" x="22" y="290" width="16" height="16" rx="3"/>' +
      '<rect class="b-brass" x="162" y="290" width="16" height="16" rx="3"/>' +
      // clasp
      '<rect class="b-cap" x="88" y="176" width="24" height="34" rx="3"/>' +
      '<circle cx="100" cy="190" r="3.2" fill="#000" opacity=".55"/>' +
      '<rect x="99" y="190" width="2" height="9" fill="#000" opacity=".55"/>' +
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
    return open('royal', 'Royal Oud Cristal, hand-cut crystal bottle', v) + '<defs>' + sheen(g) + '</defs>' +
      // ornate 24k cap
      '<rect class="b-cap" x="80" y="10" width="40" height="9" rx="1.5"/>' +
      '<polygon class="b-cap" points="86,19 114,19 110,50 90,50"/>' +
      '<polygon points="100,19 114,19 110,50 100,50" fill="#000" opacity=".16"/>' +
      '<rect class="b-cap" x="83" y="50" width="34" height="8" rx="1"/>' +
      '<rect class="b-cap-dark" x="90" y="58" width="20" height="13"/>' +
      // crystal body
      '<polygon class="b-glass" points="' + pts(outer) + '"/>' +
      '<polygon class="b-liquid" points="' + pts(inner) + '"/>' + facets +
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
    return open('eid', 'Eid Doré 2026, amber bottle with gold-leaf flecks', v) + '<defs>' + sheen(g) + '</defs>' +
      '<path class="b-cap" d="M80 62V34Q80 12 100 12Q120 12 120 34V62Z"/>' +
      '<rect class="b-hl" x="86" y="22" width="3" height="38" opacity=".35"/>' +
      '<rect class="b-cap-dark" x="88" y="62" width="24" height="18"/>' +
      '<path class="b-glass" d="' + body + '"/>' +
      '<path class="b-liquid" d="M50 112H150V282Q150 294 138 294H62Q50 294 50 282Z"/>' +
      '<rect x="50" y="112" width="100" height="1.5" fill="#fff" opacity=".35"/>' + flecks +
      '<rect class="shimmer" x="58" y="120" width="12" height="160" fill="#fff" opacity="0"/>' +
      // crescent label
      '<circle class="b-ring" cx="100" cy="200" r="24"/>' +
      '<path class="b-crescent" d="M106 184A16 16 0 1 0 106 216A12.5 12.5 0 1 1 106 184Z"/>' +
      '<polygon class="b-crescent" points="110,196 111.6,200 116,200.4 112.6,203 113.8,207.4 110,205 106.2,207.4 107.4,203 104,200.4 108.4,200"/>' +
      '<text class="b-text-sm" x="100" y="240" text-anchor="middle" font-size="5">EID DORÉ · 2026</text>' +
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
    // a six-armed snowflake
    let flake = '';
    for (let i = 0; i < 3; i++) flake += '<line x1="100" y1="168" x2="100" y2="204" transform="rotate(' + (i * 60) + ' 100 186)" class="b-flake"/>';
    return open('solstice', 'Solstice Argent, frosted silver bottle', v) + '<defs>' + sheen(g) + '</defs>' +
      '<rect class="b-cap" x="80" y="14" width="40" height="52" rx="3"/>' +
      '<rect x="80" y="54" width="40" height="1" fill="#000" opacity=".25"/>' +
      '<rect x="85" y="14" width="3" height="52" fill="#fff" opacity=".45"/>' +
      '<rect class="b-cap-dark" x="90" y="66" width="20" height="10"/>' +
      '<rect class="b-frost" x="48" y="74" width="104" height="228" rx="8"/>' + frost +
      // clear window showing the liquid
      '<rect class="b-glass" x="94" y="112" width="12" height="150" rx="6"/>' +
      '<rect class="b-liquid" x="95" y="150" width="10" height="111" rx="5"/>' +
      '<rect class="shimmer" x="96" y="156" width="3" height="96" fill="#fff" opacity="0"/>' + flake +
      '<text class="b-text-sm b-dark" x="100" y="236" text-anchor="middle" font-size="5.2">SOLSTICE ARGENT</text>' +
      '<rect x="54" y="80" width="6" height="216" rx="3" fill="#fff" opacity=".45"/>' +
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
