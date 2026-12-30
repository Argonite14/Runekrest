/**
 * RUNEKREST — SEED CATALOG
 * ---------------------------------------------------------------------------
 * This file is the local source of truth while no backend is connected.
 * When VITE_API_BASE_URL is set, GET /products must return an array of
 * products with this exact shape (see README "Backend & checkout integration").
 *
 * All money values are integer cents (USD), e.g. 124000 -> $1,240.00
 * Every product exposes `variants`; products without options have a single
 * variant with id "default". Stock lives on each variant.
 */

export const CATEGORIES = [
  {
    id: 'apparel',
    code: 'CAT_01',
    label: 'Apparel',
    tagline: 'Technical garments',
    description:
      'Structural silhouettes cut from technical cloth and finished with metallic gold embroidery. Designed for silent movement and northern weather.',
    image: '/images/category-apparel.jpg',
    accent: 'Explore collection',
  },
  {
    id: 'technology',
    code: 'CAT_02',
    label: 'Technology',
    tagline: 'Electronics & instruments',
    description:
      'Instruments built around hand-finished metal and bespoke acoustic or mechanical movements. Every circuit is treated as a relic.',
    image: '/images/category-technology.jpg',
    accent: 'Explore artifacts',
  },
  {
    id: 'lifestyle',
    code: 'CAT_03',
    label: 'Lifestyle',
    tagline: 'Objects of daily ritual',
    description:
      'Small forged objects and vessels for everyday practice. Weighted, numbered and calibrated to outlive their owner.',
    image: '/images/detail-talisman.jpg',
    accent: 'Explore objects',
  },
];

const RAW_PRODUCTS = [
  {
    id: 'watch',
    slug: 'chronos-rune-watch',
    title: 'Chronos Rune Watch',
    category: 'technology',
    eyebrow: 'Timepiece',
    badge: 'Limited edition',
    tagline: '50 numbered pieces',
    price: 124000,
    compareAtPrice: null,
    releasedAt: '2026-11-08',
    featured: true,
    featuredRank: 1,
    optionName: 'Strap',
    images: ['/images/product-watch.jpg'],
    description:
      'Forged from aircraft-grade titanium with hand-etched elder futhark inscriptions along the bezel. Features a sapphire crystal lens and a bespoke mechanical movement.',
    details:
      'Each Chronos begins as a single billet of Grade 5 titanium, milled for eleven hours before the bezel is hand-etched with the elder futhark cycle. Inside, the RK-04 calibre is assembled, regulated and cold-tempered for 48 hours in the northern vault. Fifty pieces exist; each case back carries its forge number.',
    care: 'Wipe the sapphire crystal with a dry microfibre cloth. The leather strap should be kept away from prolonged moisture. Service interval: 5 years.',
    specs: [
      { label: 'Case material', value: 'Grade 5 titanium, PVD obsidian' },
      { label: 'Movement', value: 'RK-04 manual calibre, 72h power reserve' },
      { label: 'Crystal', value: 'Anti-reflective sapphire' },
      { label: 'Water resistance', value: '10 ATM' },
      { label: 'Case diameter', value: '40 mm' },
      { label: 'Inscription', value: 'Hand-etched Elder Futhark bezel' },
    ],
    variants: [
      { id: 'polymer', label: 'Obsidian Polymer', price: 124000, stock: 7, sku: 'RK-A01-POL' },
      { id: 'leather', label: 'Forged Leather', price: 124000, stock: 5, sku: 'RK-A01-LTH' },
    ],
  },
  {
    id: 'headphones',
    slug: 'aether-headphones',
    title: 'Aether Headphones',
    category: 'technology',
    eyebrow: 'Acoustics',
    badge: 'Closed-back',
    tagline: 'Beryllium drivers',
    price: 62000,
    compareAtPrice: null,
    releasedAt: '2026-09-12',
    featured: true,
    featuredRank: 4,
    optionName: 'Termination',
    images: ['/images/product-headphones.jpg'],
    description:
      'Beryllium drivers housed in resonance-damped matte carbon fiber. Active sonic shielding recalibrated for pure atmospheric isolation.',
    details:
      'The Aether was tuned inside an anechoic chamber carved beneath the Iron Vault. Its 45mm beryllium drivers sit inside resonance-damped carbon fibre cups, ringed by a gold rune bezel that doubles as a passive heat sink. Every pair is individually frequency-plotted and signed by the acoustician who calibrated it.',
    care: 'Store in the supplied vault pouch. Replace ear pads every 24 months. Do not expose the drivers to moisture or sustained heat.',
    specs: [
      { label: 'Drivers', value: '45 mm beryllium, closed-back' },
      { label: 'Housing', value: 'Resonance-damped carbon fibre' },
      { label: 'Impedance', value: '32 ohm' },
      { label: 'Frequency response', value: '5 Hz – 40 kHz' },
      { label: 'Cable', value: '2.0 m detachable, braided' },
      { label: 'Weight', value: '285 g' },
    ],
    variants: [
      { id: 'trs', label: '3.5mm TRS', price: 62000, stock: 20, sku: 'RK-A04-TRS' },
      { id: 'balanced', label: '4.4mm Balanced', price: 62000, stock: 14, sku: 'RK-A04-BAL' },
    ],
  },
  {
    id: 'tee',
    slug: 'sigil-heavyweight-tee',
    title: 'Sigil Heavyweight Tee',
    category: 'apparel',
    eyebrow: 'Apparel',
    badge: 'Essentials',
    tagline: 'Heavyweight cotton',
    price: 8500,
    compareAtPrice: null,
    releasedAt: '2026-08-20',
    featured: true,
    featuredRank: 2,
    optionName: 'Size',
    images: ['/images/product-tee.jpg'],
    description:
      '400gsm technical cotton blend featuring high-density metallic gold embroidery. A structural silhouette designed for durability and silent movement.',
    details:
      'Cut from a 400gsm technical cotton blend and garment-dyed in obsidian black, the Sigil tee is built on a structured box pattern that holds its shape through years of wear. The chest sigil is stitched in high-density metallic gold thread — 4,800 stitches per emblem — and every seam is twin-needle reinforced.',
    care: 'Machine wash cold, inside out, with like colours. Do not bleach. Line dry in shade. Warm iron on reverse; never iron the embroidery directly.',
    specs: [
      { label: 'Fabric', value: '400gsm technical cotton blend' },
      { label: 'Embroidery', value: 'High-density metallic gold thread' },
      { label: 'Fit', value: 'Structured, true to size' },
      { label: 'Neckline', value: 'Reinforced rib crew' },
      { label: 'Care', value: 'Cold wash, line dry' },
    ],
    variants: [
      { id: 's', label: 'S', price: 8500, stock: 18, sku: 'RK-A02-S' },
      { id: 'm', label: 'M', price: 8500, stock: 26, sku: 'RK-A02-M' },
      { id: 'l', label: 'L', price: 8500, stock: 21, sku: 'RK-A02-L' },
      { id: 'xl', label: 'XL', price: 8500, stock: 12, sku: 'RK-A02-XL' },
      { id: 'xxl', label: 'XXL', price: 8500, stock: 4, sku: 'RK-A02-XXL' },
    ],
  },
  {
    id: 'footwear',
    slug: 'runestride-footwear',
    title: 'Runestride Footwear',
    category: 'apparel',
    eyebrow: 'Footwear',
    badge: 'Water-resistant',
    tagline: 'Kinetic recovery sole',
    price: 44000,
    compareAtPrice: null,
    releasedAt: '2026-10-02',
    featured: false,
    featuredRank: 99,
    optionName: 'Size (EU)',
    images: ['/images/product-footwear.jpg'],
    description:
      'Kinetic energy recovery system integrated into a forged polymer sole. Water-resistant technical mesh with woven gold sigils.',
    details:
      'The Runestride pairs a water-resistant technical mesh upper with a forged polymer sole that recovers kinetic energy through every stride. Woven gold sigils mark the lateral panel — a quiet signature rather than a shout. The heel counter is cold-tempered to hold its geometry for years of northern pavement.',
    care: 'Brush clean with a soft damp cloth and air dry away from direct heat. Do not machine wash. Re-tension laces after wet use.',
    specs: [
      { label: 'Upper', value: 'Water-resistant technical mesh' },
      { label: 'Sole', value: 'Forged polymer with kinetic recovery core' },
      { label: 'Signature', value: 'Woven gold sigils' },
      { label: 'Heel-to-toe drop', value: '8 mm' },
      { label: 'Weight', value: '310 g (EU 42)' },
    ],
    variants: [
      { id: 'eu40', label: 'EU 40', price: 44000, stock: 8, sku: 'RK-A05-40' },
      { id: 'eu41', label: 'EU 41', price: 44000, stock: 11, sku: 'RK-A05-41' },
      { id: 'eu42', label: 'EU 42', price: 44000, stock: 15, sku: 'RK-A05-42' },
      { id: 'eu43', label: 'EU 43', price: 44000, stock: 12, sku: 'RK-A05-43' },
      { id: 'eu44', label: 'EU 44', price: 44000, stock: 7, sku: 'RK-A05-44' },
      { id: 'eu45', label: 'EU 45', price: 44000, stock: 4, sku: 'RK-A05-45' },
      { id: 'eu46', label: 'EU 46', price: 44000, stock: 3, sku: 'RK-A05-46' },
    ],
  },
  {
    id: 'talisman',
    slug: 'talisman-rk-880',
    title: 'Talisman RK-880',
    category: 'lifestyle',
    eyebrow: 'Objects',
    badge: 'Hand-numbered',
    tagline: 'Titanium, 7.4 Hz resonance',
    price: 48000,
    compareAtPrice: null,
    releasedAt: '2026-12-01',
    featured: false,
    featuredRank: 99,
    optionName: null,
    images: ['/images/detail-talisman.jpg'],
    description:
      'A palm-weighted titanium sphere inlaid with burnished gold bands. Modelled on the talisman our founders carried into the first cold-forge trials.',
    details:
      'The RK-880 is machined from a solid billet of Grade 5 anodized titanium, then hand-inlaid with six burnished gold bands and laser-engraved with elder futhark staves around its equator. Its 7.4 Hz acoustic signature is tuned to the geothermal resonance measured at the Iron Vault. Each talisman is hand-numbered and arrives in a sealed obsidian presentation case.',
    care: 'Polish with a dry microfibre cloth. Avoid abrasive cleaners and prolonged immersion in salt water. The gold inlay is solid and may be cleaned with warm water and a soft brush.',
    specs: [
      { label: 'Material', value: 'Grade 5 anodized titanium' },
      { label: 'Inlay', value: 'Burnished 24k gold bands' },
      { label: 'Engraving', value: 'Laser-cut Futhark staves' },
      { label: 'Frequency', value: '7.4 Hz geothermic resonance' },
      { label: 'Temperature range', value: '−40°C to +85°C' },
      { label: 'Geometric error', value: '< 0.0002 mm fractal match' },
      { label: 'Diameter, weight', value: '46 mm, 186 g' },
    ],
    variants: [
      { id: 'default', label: 'Standard', price: 48000, stock: 28, sku: 'RK-A06-880' },
    ],
  },
];

/** Products that are announced but not yet purchasable. */
export const UPCOMING_DROPS = [
  {
    id: 'case',
    slug: 'void-carry-case',
    title: 'Void Carry Case',
    category: 'lifestyle',
    eyebrow: 'Gear',
    badge: 'Coming 2027',
    tagline: 'Spring 2027',
    price: null,
    compareAtPrice: null,
    releasedAt: null,
    featured: true,
    featuredRank: 3,
    optionName: null,
    images: [],
    locked: true,
    description:
      'A crush-resistant obsidian shell for carrying instruments across borders. Expected in spring 2027.',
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
