/* ==========================================================================
   data.js — the whole catalogue lives here. Edit this file to change products.
   Everything is plain global data so every other script can read it.
   ========================================================================== */

/* ---- The three ranges ---------------------------------------------------- */
const RANGES = {
  atelier: {
    id: 'atelier',
    name: 'Atelier',
    numeral: 'I',
    tagline: 'The signature range',
    intro: 'Four scents, each built around a single raw material and refined over many months.',
    story: [
      'Atelier is where the house began. Each scent is built around one raw material, then edited until only the essential remains.',
      'The flacon is deliberately plain: thick clear glass, a heavy base, a slim gold cap. It leaves the speaking to the liquid.'
    ],
    facts: [['Bottle', 'Tall glass flacon'], ['Sizes', '50 ml · 100 ml'], ['Cap', 'Slim gold']]
  },
  heritage: {
    id: 'heritage',
    name: 'Héritage',
    numeral: 'II',
    tagline: 'Tailored, cut close',
    intro: 'Scents borrowed from the tailor\u2019s table: wool, leather, a pressed collar.',
    story: [
      'Héritage takes its language from classic suiting. Each scent is cut close, finished by hand and worn like a good jacket: without announcement.',
      'The slim cylinder closes with a heavy brushed-metal collar and a flat cap, with the weight and balance of a cufflink.'
    ],
    facts: [['Bottle', 'Slim cylinder'], ['Sizes', '75 ml · 125 ml'], ['Collar', 'Brushed metal']]
  },
  voyage: {
    id: 'voyage',
    name: 'Voyage',
    numeral: 'III',
    tagline: 'Made for arriving well',
    intro: 'A refillable flacon in a small trunk-style case, engraved with your initials.',
    story: [
      'Voyage is for the traveller who prefers to arrive already dressed. The flacon rests in a small trunk-style case, closed with a gold clasp.',
      'It refills from a 200 ml pair, so the bottle is never replaced. Up to three initials may be engraved at no charge.'
    ],
    facts: [['Bottle', 'Rounded flacon, trunk case'], ['Sizes', '100 ml · 200 ml refill pair'], ['Engraving', 'Up to 3 initials, free']]
  },
  rares: {
    id: 'rares',
    name: 'Les Éditions Rares',
    numeral: '',
    tagline: 'Numbered pieces',
    intro: 'One-off bottles, numbered and presented in wooden cases.',
    story: [], facts: []
  }
};
const RANGE_ORDER = ['atelier', 'heritage', 'voyage'];

/* Default cap tone per range (a scent can override with its own `cap`) */
const RANGE_CAPS = { atelier: '#b89a5e', heritage: '#7d776d', voyage: '#b89a5e' };

/* ---- The twelve core scents ---------------------------------------------- */
/* family: woody | floral | amber | fresh   (used by the shop filter) */
const PRODUCTS = [
  /* ATELIER */
  { id: 'ambre-dore', name: 'Ambre Doré', range: 'atelier', family: 'amber', tag: 'Bestseller',
    desc: 'Late sun on warm cedar, softened by split vanilla bean. A slow amber that settles into the skin and stays the evening.',
    notes: { top: 'Warm cedar', heart: 'Vanilla bean', base: 'Amber' },
    sizes: [{ label: '50 ml', price: 480 }, { label: '100 ml', price: 690 }], liquid: '#b9792b' },
  { id: 'oud-velours', name: 'Oud Velours', range: 'atelier', family: 'woody', tag: 'Bestseller',
    desc: 'Smoked oud wrapped in rose petals and a thread of saffron. Dark, soft and quietly commanding, like velvet in candlelight.',
    notes: { top: 'Saffron', heart: 'Rose', base: 'Smoked oud' },
    sizes: [{ label: '50 ml', price: 520 }, { label: '100 ml', price: 740 }], liquid: '#5a1824' },
  { id: 'vetiver-noir', name: 'Vétiver Noir', range: 'atelier', family: 'woody', tag: 'New',
    desc: 'Black vetiver cut with cardamom and worn leather. Cool earth after rain, and the stillness that follows.',
    notes: { top: 'Cardamom', heart: 'Leather', base: 'Black vetiver' },
    sizes: [{ label: '50 ml', price: 480 }, { label: '100 ml', price: 690 }], liquid: '#1c2a22' },
  { id: 'rose-eternelle', name: 'Rose Éternelle', range: 'atelier', family: 'floral', tag: 'New',
    desc: 'Taif rose picked at dawn, set against white musk and a spark of pink pepper. Romantic without sweetness, and made to last.',
    notes: { top: 'Pink pepper', heart: 'Taif rose', base: 'White musk' },
    sizes: [{ label: '50 ml', price: 490 }, { label: '100 ml', price: 710 }], liquid: '#b57a82' },

  /* HÉRITAGE */
  { id: 'sartorial', name: 'Sartorial', range: 'heritage', family: 'fresh', tag: 'New', cap: '#8d939c',
    desc: 'Bergamot and iris pressed like a fresh collar, resting on grey amber. Precise, clean and impeccably cut.',
    notes: { top: 'Bergamot', heart: 'Iris', base: 'Grey amber' },
    sizes: [{ label: '75 ml', price: 890 }, { label: '125 ml', price: 1150 }], liquid: '#3d4f66' },
  { id: 'cuir-imperial', name: 'Cuir Impérial', range: 'heritage', family: 'amber', tag: 'Bestseller', cap: '#8a6a3e',
    desc: 'Russian leather and cured tobacco leaf over a warm bed of tonka. The scent of a well-travelled study, unhurried and assured.',
    notes: { top: 'Tobacco leaf', heart: 'Russian leather', base: 'Tonka' },
    sizes: [{ label: '75 ml', price: 950 }, { label: '125 ml', price: 1250 }], liquid: '#7a4521' },
  { id: 'bois-sacre', name: 'Bois Sacré', range: 'heritage', family: 'woody', tag: 'Bestseller', cap: '#756b5c',
    desc: 'Sandalwood and temple incense drift through a cup of black tea. Quiet, smoky and meditative.',
    notes: { top: 'Black tea', heart: 'Incense', base: 'Sandalwood' },
    sizes: [{ label: '75 ml', price: 920 }, { label: '125 ml', price: 1190 }], liquid: '#5c5247' },
  { id: 'nuit-de-cedre', name: 'Nuit de Cèdre', range: 'heritage', family: 'woody', tag: 'New', cap: '#5f6b60',
    desc: 'Cedar and juniper lifted by a shaving of dark chocolate. A walk through a night forest: cold air, warm wood.',
    notes: { top: 'Juniper', heart: 'Cedar', base: 'Dark chocolate' },
    sizes: [{ label: '75 ml', price: 890 }, { label: '125 ml', price: 1150 }], liquid: '#1f3326' },

  /* VOYAGE */
  { id: 'sahara-blanc', name: 'Sahara Blanc', range: 'voyage', family: 'fresh', tag: 'Bestseller',
    desc: 'White sand musk and a breath of salt, brightened by neroli. Light as linen, made for long horizons.',
    notes: { top: 'Neroli', heart: 'Sea salt', base: 'White sand musk' },
    sizes: [{ label: '100 ml', price: 1450 }, { label: '200 ml refill pair', price: 1950 }], liquid: '#d8c9a3' },
  { id: 'mer-dor', name: 'Mer d\u2019Or', range: 'voyage', family: 'fresh', tag: 'New',
    desc: 'Sea air and ripe fig meet golden amber at the water\u2019s edge. Sun-warmed skin, open windows, a slow afternoon.',
    notes: { top: 'Sea air', heart: 'Fig', base: 'Golden amber' },
    sizes: [{ label: '100 ml', price: 1490 }, { label: '200 ml refill pair', price: 1990 }], liquid: '#6f8a7c' },
  { id: 'jardin-secret', name: 'Jardin Secret', range: 'voyage', family: 'floral', tag: 'Limited',
    desc: 'Jasmine and green tea unfold over mossy wood. A walled garden at dusk, cool and softly green.',
    notes: { top: 'Green tea', heart: 'Jasmine', base: 'Mossy wood' },
    sizes: [{ label: '100 ml', price: 1450 }, { label: '200 ml refill pair', price: 1950 }], liquid: '#8b9a6b' },
  { id: 'minuit-a-dubai', name: 'Minuit à Dubaï', range: 'voyage', family: 'amber', tag: 'Limited',
    desc: 'Oud and cardamom beneath night-blooming jasmine. The city after dark: warm stone and heavy blossom.',
    notes: { top: 'Cardamom', heart: 'Night-blooming jasmine', base: 'Oud' },
    sizes: [{ label: '100 ml', price: 1550 }, { label: '200 ml refill pair', price: 2100 }], liquid: '#2e2547' }
];

/* ---- Les Éditions Rares (collector pieces) ------------------------------- */
const RARES = [
  { id: 'royal-oud-cristal', name: 'Royal Oud Cristal', range: 'rares', bottle: 'royal-oud-cristal', family: 'woody', tag: 'Limited',
    desc: 'Aged oud and Taif rose, poured into hand-cut crystal beneath a 24k-plated cap. Each piece is numbered and presented in a wooden case.',
    notes: { top: 'Saffron', heart: 'Taif rose', base: 'Aged oud' },
    sizes: [{ label: '150 ml', price: 2500 }], liquid: '#6b3a1a', cap: '#d4b25a',
    edition: 99, remaining: 23, spec: 'Hand-cut crystal · 24k-plated cap · 150 ml' },
  { id: 'eid-dore-2026', name: 'Eid Doré 2026', range: 'rares', bottle: 'eid-dore-2026', family: 'amber', tag: 'Limited',
    desc: 'Amber warmed with cardamom and saffron, flecked with gold leaf that drifts when the bottle turns. A seasonal edition, made once.',
    notes: { top: 'Cardamom', heart: 'Saffron', base: 'Amber' },
    sizes: [{ label: '100 ml', price: 1350 }], liquid: '#c98a2e', cap: '#c9a95e',
    edition: 500, remaining: 186, spec: 'Amber glass · gold-leaf flecks · 100 ml' },
  { id: 'solstice-argent', name: 'Solstice Argent', range: 'rares', bottle: 'solstice-argent', family: 'fresh', tag: 'Limited',
    desc: 'Frosted silver glass over cold bergamot, white pepper and pale woods. A winter edition, bright as first frost.',
    notes: { top: 'Bergamot', heart: 'White pepper', base: 'Pale woods' },
    sizes: [{ label: '100 ml', price: 1190 }], liquid: '#cfd8df', cap: '#c3c7cc',
    edition: 300, remaining: 141, spec: 'Frosted silver bottle · 100 ml' },
  { id: 'coffret-atelier', name: 'Le Coffret Atelier', range: 'rares', bottle: 'coffret-atelier', family: 'amber', tag: 'Bestseller',
    desc: 'All four Atelier scents in 15 ml travel flacons, laid in a leather case with a gold clasp. The easiest way to find a signature.',
    contents: ['Ambre Doré', 'Oud Velours', 'Vétiver Noir', 'Rose Éternelle'],
    sizes: [{ label: '4 × 15 ml', price: 790 }], liquid: '#b9792b', cap: '#b89a5e',
    edition: 750, remaining: 312, spec: 'Four 15 ml flacons · leather case' }
];

/* ---- Discovery Set (the builder page is separate) ------------------------ */
const DISCOVERY = {
  id: 'discovery-set', name: 'Discovery Set', range: 'rares', bottle: 'discovery',
  price: 320, picks: 5,
  sizes: [{ label: '5 × 5 ml', price: 320 }],
  liquid: '#b9792b', cap: '#b89a5e', tag: ''
};

/* ---- Small helpers used everywhere --------------------------------------- */

/* Find any sellable thing by id (core scent, rare edition or discovery set) */
function findProduct(id) {
  if (id === DISCOVERY.id) return DISCOVERY;
  return PRODUCTS.find(p => p.id === id) || RARES.find(p => p.id === id) || null;
}

/* The smallest price of a product, for "from AED X" */
function fromPrice(p) {
  return Math.min.apply(null, p.sizes.map(s => s.price));
}

/* Consistent price format: AED 1,250 (decimals only when needed, e.g. VAT) */
function formatPrice(n) {
  const whole = Math.abs(n % 1) < 0.005;
  return 'AED ' + n.toLocaleString('en-US', {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2
  });
}

/* Human name of the range a product belongs to */
function rangeName(p) {
  return p.id === DISCOVERY.id ? 'Discovery' : RANGES[p.range].name;
}
