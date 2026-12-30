/**
 * RUNEKREST SEED CATALOG
 * ---------------------------------------------------------------------------
 * This file is the local source of truth while no backend is connected.
 * When VITE_API_BASE_URL is set, GET /products must return an array of
 * products with this exact shape (see README "Backend & checkout integration").
 *
 * All money values are integer cents (USD), e.g. 34000 -> $340.00
 * Every product exposes `variants`; products without options have a single
 * variant with id "default". Stock lives on each variant.
 */

export const CATEGORIES = [
  {
    id: 'keyboards',
    code: 'CAT_01',
    label: 'Keyboards',
    tagline: 'Mechanical keyboards',
    description:
      'Machined aluminium cases, hot-swap boards and weighted bases. Every part chosen so the keyboard can be serviced, modified and kept.',
    accent: 'View keyboards',
  },
  {
    id: 'macro-pads',
    code: 'CAT_02',
    label: 'Macro pads',
    tagline: 'Small bench instruments',
    description:
      'Compact control surfaces with real switches, metal enclosures and open firmware. Built for repetitive work rather than decoration.',
    accent: 'View macro pads',
  },
  {
    id: 'desk',
    code: 'CAT_03',
    label: 'Desk tools',
    tagline: 'Objects for the workbench',
    description:
      'Wrist rests, trays and rules in timber, leather and brass. Quiet tools that earn a place on the desk and age with use.',
    accent: 'View desk tools',
  },
];

const RAW_PRODUCTS = [
  {
    id: 'kiruna-65',
    slug: 'kiruna-65',
    title: 'Kiruna 65',
    category: 'keyboards',
    eyebrow: 'Keyboard',
    badge: 'In production',
    tagline: 'Aluminium 65% · 1.6 kg',
    price: 34000,
    compareAtPrice: null,
    releasedAt: '2026-10-14',
    featured: true,
    featuredRank: 1,
    optionName: 'Finish',
    images: [],
    description:
      'A compact 65% keyboard in bead-blasted aluminium with a gasket-mounted plate, hot-swap socket and a solid brass weight. Heavy enough to stay put, simple enough to open and maintain.',
    details:
      'The Kiruna begins as a solid billet of 6063 aluminium, machined in two halves and bead-blasted by hand before anodising. The plate floats on silicone gaskets to soften the typing feel without foam or filler. Every board is assembled, flashed and checked key by key in the studio; the case opens with eight screws and standard parts, so switches, stabilisers and cable can all be replaced.',
    care: 'Wipe the case with a dry cloth. Brush dust from between keycaps monthly. Switches and stabilisers are hot-swap or screw-in parts and can be replaced with standard tools.',
    specs: [
      { label: 'Layout', value: '65% · 68 keys · ANSI' },
      { label: 'Case', value: 'CNC 6063 aluminium, bead-blasted' },
      { label: 'Mount', value: 'Gasket-mounted aluminium plate' },
      { label: 'PCB', value: 'Hot-swap, USB-C, QMK / VIA' },
      { label: 'Weight', value: 'Brass internal weight' },
      { label: 'Mass', value: '1.6 kg assembled' },
    ],
    variants: [
      { id: 'silver', label: 'Bead-blasted silver', price: 34000, stock: 14, sku: 'RK-K65-SIL' },
      { id: 'graphite', label: 'Graphite anodised', price: 34000, stock: 9, sku: 'RK-K65-GRA' },
    ],
  },
  {
    id: 'ledger-tkl',
    slug: 'ledger-tkl',
    title: 'Ledger TKL',
    category: 'keyboards',
    eyebrow: 'Keyboard',
    badge: 'In production',
    tagline: 'Steel plate · 2.1 kg',
    price: 39500,
    compareAtPrice: null,
    releasedAt: '2026-09-02',
    featured: true,
    featuredRank: 2,
    optionName: 'Finish',
    images: [],
    description:
      'A full-size tenkeyless board for long days of writing and code. Rigid steel plate, sealed aluminium enclosure and a detachable cable: no lighting, no software to install.',
    details:
      'The Ledger is built around a 1.5 mm steel plate and a sealed 6063 aluminium case that keeps dust and crumbs out of the PCB. Its 87-key layout keeps navigation keys where they belong without widening the desk footprint. Firmware is open and documented; the board works out of the box with no account, driver or cloud service.',
    care: 'Wipe the case with a dry cloth. Keycaps and switches are removable for cleaning. Use a dry brush or compressed air around the plate.',
    specs: [
      { label: 'Layout', value: 'Tenkeyless · 87 keys · ANSI' },
      { label: 'Case', value: 'CNC 6063 aluminium, sealed' },
      { label: 'Plate', value: '1.5 mm steel, powder-coated' },
      { label: 'PCB', value: 'Hot-swap, USB-C, QMK / VIA' },
      { label: 'Typing angle', value: '7° fixed' },
      { label: 'Mass', value: '2.1 kg assembled' },
    ],
    variants: [
      { id: 'graphite', label: 'Graphite anodised', price: 39500, stock: 11, sku: 'RK-TKL-GRA' },
      { id: 'oxide', label: 'Oxide red anodised', price: 39500, stock: 6, sku: 'RK-TKL-OXI' },
    ],
  },
  {
    id: 'foundry-pad',
    slug: 'foundry-pad',
    title: 'Foundry Pad',
    category: 'macro-pads',
    eyebrow: 'Macro pad',
    badge: 'In production',
    tagline: 'Nine keys · one encoder',
    price: 16500,
    compareAtPrice: null,
    releasedAt: '2026-08-18',
    featured: true,
    featuredRank: 3,
    optionName: 'Finish',
    images: [],
    description:
      'A nine-key macro pad with a knurled aluminium encoder, machined enclosure and open firmware. For shortcuts you use a hundred times a day, mapped once and kept.',
    details:
      'The Foundry Pad is cut from the same 6063 aluminium as our keyboards and finished in the same small batches. Its 3×3 grid uses standard MX-compatible switches; the rotary encoder is a mechanical part with a replaceable knob and no soldered-in battery. The PCB runs QMK, so every key and turn is yours to define across operating systems.',
    care: 'Wipe the enclosure with a dry cloth. Remove the knob with a gentle pull to clean beneath it. Switches are hot-swap.',
    specs: [
      { label: 'Keys', value: '9 keys, 3×3 grid' },
      { label: 'Encoder', value: 'Knurled aluminium rotary' },
      { label: 'Case', value: 'CNC 6063 aluminium' },
      { label: 'PCB', value: 'Hot-swap, USB-C, QMK' },
      { label: 'Dimensions', value: '96 × 96 × 22 mm' },
      { label: 'Mass', value: '280 g' },
    ],
    variants: [
      { id: 'silver', label: 'Bead-blasted silver', price: 16500, stock: 22, sku: 'RK-PAD-SIL' },
      { id: 'graphite', label: 'Graphite anodised', price: 16500, stock: 18, sku: 'RK-PAD-GRA' },
    ],
  },
  {
    id: 'bench-wrist-rest',
    slug: 'bench-wrist-rest',
    title: 'Bench Wrist Rest',
    category: 'desk',
    eyebrow: 'Desk tool',
    badge: 'New',
    tagline: 'Oiled walnut · 65% length',
    price: 8500,
    compareAtPrice: null,
    releasedAt: '2026-11-20',
    featured: true,
    featuredRank: 4,
    optionName: 'Timber',
    images: [],
    description:
      'A solid hardwood wrist rest finished by hand with oil and wax. Cut to match the Kiruna 65 and weighted with a cork base that will not slide on a desk.',
    details:
      'Each rest is cut from kiln-dried hardwood, eased by hand on every edge and finished with three coats of hardwax oil. The cork base is glued with a flexible wood adhesive so it can be replaced if it ever wears through. Timber is a living material: grain and tone vary from piece to piece, and the surface will deepen in colour with use.',
    care: 'Wipe with a slightly damp cloth and dry immediately. Re-oil once or twice a year with a thin coat of mineral oil or hardwax oil. Keep away from direct heat.',
    specs: [
      { label: 'Timber', value: 'Solid American walnut' },
      { label: 'Length', value: '318 mm · fits 65% boards' },
      { label: 'Profile', value: '12 mm front, 15 mm rear' },
      { label: 'Finish', value: 'Hardwax oil, hand-buffed' },
      { label: 'Base', value: 'Replaceable cork' },
      { label: 'Mass', value: '410 g' },
    ],
    variants: [
      { id: 'walnut', label: 'Walnut', price: 8500, stock: 30, sku: 'RK-BWR-WAL' },
      { id: 'ash', label: 'Ash', price: 8500, stock: 19, sku: 'RK-BWR-ASH' },
    ],
  },
  {
    id: 'tray-no-1',
    slug: 'tray-no-1',
    title: 'Tray No. 1',
    category: 'desk',
    eyebrow: 'Desk tool',
    badge: 'New',
    tagline: 'Vegetable-tanned leather',
    price: 7200,
    compareAtPrice: null,
    releasedAt: '2026-11-05',
    featured: false,
    featuredRank: 99,
    optionName: 'Colour',
    images: [],
    description:
      'A shallow valet tray for keys, a watch, a pen and the small things that otherwise drift across a desk. Wet-moulded leather over a hardwood form, stitched by hand.',
    details:
      'The tray is formed from a single piece of 2 mm vegetable-tanned leather, soaked, pressed over a hardwood mould and left to dry overnight. It is then saddle-stitched with waxed linen thread and burnished along every edge. Tanned leather has no plastic coating: it scuffs, darkens and records use, which is the point.',
    care: 'Dust with a dry cloth. Keep away from prolonged water and direct heat. Condition sparingly with a neutral leather balm once a year.',
    specs: [
      { label: 'Leather', value: '2 mm vegetable-tanned hide' },
      { label: 'Construction', value: 'Wet-moulded, saddle-stitched' },
      { label: 'Thread', value: 'Waxed linen' },
      { label: 'Dimensions', value: '180 × 110 × 24 mm' },
      { label: 'Edge', value: 'Hand-burnished' },
      { label: 'Mass', value: '135 g' },
    ],
    variants: [
      { id: 'tan', label: 'Natural tan', price: 7200, stock: 24, sku: 'RK-TR1-TAN' },
      { id: 'oxblood', label: 'Oxblood', price: 7200, stock: 15, sku: 'RK-TR1-OXB' },
      { id: 'black', label: 'Black', price: 7200, stock: 18, sku: 'RK-TR1-BLK' },
    ],
  },
  {
    id: 'rule-no-1',
    slug: 'rule-no-1',
    title: 'Rule No. 1',
    category: 'desk',
    eyebrow: 'Desk tool',
    badge: 'New',
    tagline: 'Solid brass · 150 mm',
    price: 5600,
    compareAtPrice: null,
    releasedAt: '2026-10-28',
    featured: false,
    featuredRank: 99,
    optionName: 'Scale',
    images: [],
    description:
      'A desk rule milled from solid brass with deep etched millimetre and inch scales. It has the weight to stay flat under one hand and a finish that darkens honestly with touch.',
    details:
      'Milled from 3 mm solid brass, lightly brushed and etched on both faces: millimetres along one edge, sixteenths of an inch along the other. The corners are eased by hand so it sits comfortably against a page or a plan. No lacquer: the brass will patina and can be polished or left alone.',
    care: 'Wipe with a dry cloth. Polish with a soft brass cleaner if you prefer a bright finish, or leave it to patina. Avoid contact with acids.',
    specs: [
      { label: 'Material', value: 'Solid brass · 3 mm' },
      { label: 'Length', value: '150 mm' },
      { label: 'Scales', value: 'Metric and imperial, etched both faces' },
      { label: 'Edges', value: 'Hand-eased' },
      { label: 'Finish', value: 'Brushed, unlacquered' },
      { label: 'Mass', value: '62 g' },
    ],
    variants: [
      { id: 'default', label: 'Brass', price: 5600, stock: 40, sku: 'RK-RUL-150' },
    ],
  },
];

/** Products that are announced but not yet purchasable. */
export const UPCOMING_DROPS = [
  {
    id: 'field-case',
    slug: 'field-case',
    title: 'Field Case',
    category: 'desk',
    eyebrow: 'Carry',
    badge: 'Coming 2027',
    tagline: 'Spring 2027',
    price: null,
    compareAtPrice: null,
    releasedAt: null,
    featured: true,
    featuredRank: 5,
    optionName: null,
    images: [],
    locked: true,
    description:
      'A hard-shell carry case for our keyboards and macro pads, lined in wool felt and closed with solid brass hardware. Expected in spring 2027.',
    details: '',
    care: '',
    specs: [],
    variants: [],
  },
];

function withDerived(product) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const prices = variants.map((variant) => variant.price).filter(Number.isFinite);
  return {
    ...product,
    locked: Boolean(product.locked),
    variants,
    price: prices.length > 0 ? Math.min(...prices) : product.price ?? 0,
    stock: variants.reduce((sum, variant) => sum + (Number.isFinite(variant.stock) ? variant.stock : 0), 0),
  };
}

export const PRODUCTS = RAW_PRODUCTS.map(withDerived);

export const ALL_CATALOG_ENTRIES = [...PRODUCTS, ...UPCOMING_DROPS.map(withDerived)];

export function getCategory(categoryId) {
  return CATEGORIES.find((category) => category.id === categoryId) || null;
}

export function getProductById(id) {
  return PRODUCTS.find((product) => product.id === id) || null;
}

export function getProductBySlug(slug) {
  return ALL_CATALOG_ENTRIES.find((product) => product.slug === slug) || null;
}

export function getDefaultVariant(product) {
  if (!product || !Array.isArray(product.variants) || product.variants.length === 0) return null;
  return product.variants.find((variant) => variant.stock > 0) || product.variants[0];
}

export function getVariant(product, variantId) {
  if (!product || !Array.isArray(product.variants) || product.variants.length === 0) return null;
  if (variantId === undefined || variantId === null || variantId === '') {
    return getDefaultVariant(product);
  }
  return product.variants.find((variant) => variant.id === variantId) || null;
}

export function hasOptions(product) {
  return Boolean(product?.optionName) && Array.isArray(product?.variants) && product.variants.length > 1;
}
