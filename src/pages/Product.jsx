import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { getDefaultVariant, UPCOMING_DROPS } from '../data/products';
import { assetUrl, IS_MOCK_CHECKOUT } from '../lib/config';
import { formatMoney } from '../lib/format';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ProductCard from '../components/ProductCard';
import QuantityStepper from '../components/QuantityStepper';
import Reveal from '../components/Reveal';

function ArtifactNotice({ icon, kicker, title, message, children }) {
  return (
    <main className="relative z-10 pt-36 pb-28 px-6 md:px-margin-desktop max-w-container-max mx-auto">
      <div className="glass-panel corner-brackets max-w-2xl mx-auto p-10 md:p-14 text-center">
        <span className="material-symbols-outlined text-5xl text-primary/80 mb-5">{icon}</span>
        <p className="font-label-technical text-[10px] text-primary uppercase tracking-[0.3em] mb-3">{kicker}</p>
        <h1 className="font-headline-lg text-3xl md:text-4xl text-on-surface mb-4">{title}</h1>
        <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed mb-8">{message}</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">{children}</div>
      </div>
    </main>
  );
}

export default function Product() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { products, categories, status, error, reload, getProductBySlug } = useCatalog();
  const { addItem, closeCart } = useCart();
  const { notify } = useToast();

  // Announced drops live outside the purchasable catalog, but still get a
  // product page explaining that they are sealed until release.
  const product = getProductBySlug(slug) || UPCOMING_DROPS.find((drop) => drop.slug === slug) || null;
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [openPanel, setOpenPanel] = useState('specs');
  const [lastSlug, setLastSlug] = useState(slug);

  // Reset the selection when navigating between artifacts (state adjustment
  // during render rather than a setState-in-effect synchronization).
  if (lastSlug !== slug) {
    setLastSlug(slug);
    setSelectedVariantId(null);
    setQuantity(1);
    setActiveImage(0);
    setOpenPanel('specs');
  }

  useDocumentTitle(
    product
      ? `${product.title} | Runekrest`
      : status === 'loading'
        ? 'Loading Artifact | Runekrest'
        : 'Artifact Not Found | Runekrest',
  );

  const variants = product?.variants;
  const selectedVariant = useMemo(() => {
    if (!product) return null;
    return (variants || []).find((variant) => variant.id === selectedVariantId) || getDefaultVariant(product);
  }, [product, variants, selectedVariantId]);

  const related = useMemo(() => {
    if (!product) return [];
    const others = products.filter((item) => item.id !== product.id && !item.locked);
    const sameCategory = others.filter((item) => item.category === product.category);
    const rest = others.filter((item) => item.category !== product.category);
    return [...sameCategory, ...rest].slice(0, 3);
  }, [products, product]);

  const handleAdd = ({ goToCheckout = false } = {}) => {
    if (!product || product.locked || !selectedVariant || selectedVariant.stock <= 0) return;
    const result = addItem(product, {
      variantId: selectedVariant.id,
      quantity,
      openDrawer: !goToCheckout,
    });
    if (!result.ok) {
      notify(result.message, { tone: 'error' });
      return;
    }
    if (goToCheckout) {
      closeCart();
      navigate('/checkout');
    } else if (result.capped) {
      notify(result.message, { tone: 'info' });
    }
  };

  if (status === 'loading' && !product) {
    return (
      <main className="relative z-10 pt-32 md:pt-40 pb-24 px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16 animate-pulse">
          <div className="lg:col-span-7">
            <div className="glass-panel aspect-square bg-surface-container"></div>
          </div>
          <div className="lg:col-span-5 space-y-5">
            <div className="h-5 w-32 bg-surface-container"></div>
            <div className="h-12 w-3/4 bg-surface-container"></div>
            <div className="h-4 w-1/2 bg-surface-container"></div>
            <div className="h-8 w-32 bg-surface-container"></div>
            <div className="h-24 w-full bg-surface-container"></div>
            <div className="h-14 w-full bg-surface-container"></div>
          </div>
        </div>
      </main>
    );
  }

  if (status === 'error' && !product) {
    return (
      <ArtifactNotice
        icon="cloud_off"
        kicker="CONNECTION_INTERRUPTED"
        title="The archive could not be reached"
        message={error || 'The catalog is temporarily unavailable. Re-establish the link to continue.'}
      >
        <button
          type="button"
          onClick={reload}
          className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest"
        >
          Retry Connection
        </button>
        <Link to="/shop" className="btn-ghost px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest text-center">
          Back to Archives
        </Link>
      </ArtifactNotice>
    );
  }

  if (!product) {
    return (
      <ArtifactNotice
        icon="explore_off"
        kicker="ERROR_404 // ARTIFACT_UNLISTED"
        title="Artifact not located"
        message="The coordinates you followed do not match any entry in the archives. It may have been retired, or the link was transcribed incorrectly."
      >
        <Link to="/shop" className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest text-center">
          Enter the Archives
        </Link>
        <Link to="/" className="btn-ghost px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest text-center">
          Return Home
        </Link>
      </ArtifactNotice>
    );
  }

  if (product.locked) {
    return (
      <ArtifactNotice
        icon="lock"
        kicker={`ENCRYPTED_ARTIFACT // ${product.tagline}`}
        title={`${product.title} is still sealed`}
        message={product.description}
      >
        <Link to="/contact" className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest text-center">
          Register to be Notified
        </Link>
        <Link to="/shop" className="btn-ghost px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest text-center">
          Back to Archives
        </Link>
      </ArtifactNotice>
    );
  }

  const category = categories.find((entry) => entry.id === product.category) || null;
  const images = product.images || [];
  const currentImage = images[activeImage] || images[0] || '';
  const price = selectedVariant?.price ?? product.price;
  const stock = selectedVariant?.stock ?? 0;
  const isOut = stock <= 0;
  const stockLabel = isOut
    ? 'Out of stock // Vault empty'
    : stock <= 5
      ? `Only ${stock} remaining in the vault`
      : `${stock} in vault // Ready to dispatch`;

  const panels = [
    {
      id: 'specs',
      title: 'Specifications',
      content: (
        <dl className="divide-y divide-glass-stroke/15">
          {(product.specs || []).map((spec) => (
            <div
              key={spec.label}
              className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-6 py-3 font-label-technical text-[10px] md:text-[11px] tracking-wide"
            >
              <dt className="text-outline uppercase">{spec.label}</dt>
              <dd className="text-on-surface sm:text-right">{spec.value}</dd>
            </div>
          ))}
          <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-6 py-3 font-label-technical text-[10px] md:text-[11px] tracking-wide">
            <dt className="text-outline uppercase">SKU</dt>
            <dd className="text-on-surface sm:text-right">{selectedVariant?.sku || 'RK-UNLISTED'}</dd>
          </div>
        </dl>
      ),
    },
    {
      id: 'care',
      title: 'Materials & Care',
      content: (
        <div className="space-y-5">
          <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">{product.details}</p>
          <p className="font-label-technical text-[10px] text-outline leading-relaxed uppercase tracking-wide">
            Care_Protocol // {product.care}
          </p>
        </div>
      ),
    },
    {
      id: 'dispatch',
      title: 'Dispatch & Returns',
      content: (
        <div className="space-y-4 font-body-md text-sm text-on-surface-variant leading-relaxed">
          <p>
            Each artifact is inspected, sealed and dispatched from the Iron Vault within 48 hours.
            {IS_MOCK_CHECKOUT
              ? ' Checkout is currently running against the simulated payment vault for demonstration.'
              : ' Payment is completed securely through our hosted payment partner.'}
          </p>
          <p>
            Standard Courier: 4–7 business days (complimentary over $250, otherwise $18). Express Dispatch:
            1–2 business days ($36). Returns are accepted within 30 days in original condition — read the{' '}
            <Link
              to="/support#returns"
              className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
            >
              returns protocol
            </Link>
            .
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="relative">
      <div className="absolute inset-0 noise-bg pointer-events-none"></div>

      <main className="pt-28 md:pt-36 pb-24 px-6 md:px-margin-desktop max-w-container-max mx-auto relative z-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-label-technical text-[10px] uppercase tracking-[0.2em] text-outline mb-8 select-none"
        >
          <Link to="/shop" className="hover:text-primary transition-colors">
            Archives
          </Link>
          <span className="text-outline/40">/</span>
          {category ? (
            <>
              <Link to={`/shop?category=${category.id}`} className="hover:text-primary transition-colors">
                {category.label}
              </Link>
              <span className="text-outline/40">/</span>
            </>
          ) : null}
          <span className="text-on-surface-variant" aria-current="page">
            {product.title}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16">
          {/* Gallery */}
          <div className="lg:col-span-7">
            <div className="relative glass-panel corner-brackets overflow-hidden bg-obsidian-deep">
              <div className="relative aspect-square">
                {currentImage ? (
                  <img
                    src={assetUrl(currentImage)}
                    alt={`${product.title}${images.length > 1 ? ` — view ${activeImage + 1}` : ''}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-6xl text-outline/30">hide_image</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian-deep/45 via-transparent to-transparent pointer-events-none"></div>
                <div className="absolute top-4 left-4 bg-obsidian-deep/75 backdrop-blur-md border border-glass-stroke px-3 py-1.5 font-label-technical text-[9px] text-primary tracking-[0.2em] uppercase">
                  Visual Ref // {String(activeImage + 1).padStart(3, '0')}
                </div>
                <div className="absolute bottom-4 right-4 hidden sm:flex items-center gap-2 bg-obsidian-deep/75 backdrop-blur-md border border-glass-stroke px-3 py-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                  <span className="font-label-technical text-[9px] text-on-surface-variant tracking-[0.2em] uppercase">
                    Archive Grade // In Vault
                  </span>
                </div>
              </div>
            </div>

            {images.length > 1 ? (
              <div className="flex gap-3 mt-4">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View image ${index + 1}`}
                    aria-pressed={activeImage === index}
                    className={`w-20 h-24 overflow-hidden border transition-all duration-300 ${
                      activeImage === index
                        ? 'border-primary opacity-100'
                        : 'border-glass-stroke/40 opacity-50 hover:opacity-100'
                    }`}
                  >
                    <img src={assetUrl(image)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}

            <div className="hidden md:flex items-center justify-between mt-6 font-label-technical text-[9px] text-outline/70 uppercase tracking-[0.2em] select-none">
              <span>
                ARTIFACT_ID // {product.id.toUpperCase()}
                {selectedVariant?.sku ? `-${selectedVariant.sku}` : ''}
              </span>
              <span>Made_To_Endure</span>
            </div>
          </div>

          {/* Acquisition panel */}
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <span className="inline-flex items-center gap-2 bg-primary/10 border border-primary/25 px-3 py-1 rounded-full font-label-technical text-[9px] text-primary tracking-widest uppercase">
                {product.badge}
              </span>
              <span className="font-label-technical text-[10px] text-outline tracking-[0.2em] uppercase">
                {product.eyebrow}
              </span>
            </div>

            <h1 className="font-display-lg text-4xl md:text-5xl leading-[1.05] text-on-surface mb-3">
              {product.title}
            </h1>
            <p className="font-label-technical text-[10px] text-outline uppercase tracking-[0.2em] mb-6">
              {product.tagline}
            </p>

            <div className="flex flex-wrap items-end gap-3 mb-6">
              <span className="font-label-technical text-2xl md:text-3xl text-primary tracking-wide">
                {formatMoney(price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > price ? (
                <span className="font-label-technical text-sm text-outline line-through">
                  {formatMoney(product.compareAtPrice)}
                </span>
              ) : null}
              <span className="font-label-technical text-[9px] text-outline/70 uppercase tracking-wider pb-1.5 sm:ml-auto">
                Tax &amp; shipping calculated at checkout
              </span>
            </div>

            <div className="technical-divider mb-6 opacity-70"></div>

            <p className="font-body-md text-on-surface-variant text-sm md:text-base leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Options + stock */}
            {product.optionName && (variants || []).length > 1 ? (
              <div className="mb-7">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <span className="font-label-technical text-[10px] text-primary uppercase tracking-[0.2em]">
                    Select {product.optionName}
                  </span>
                  <span className="font-label-technical text-[10px] text-outline uppercase tracking-wider">
                    {selectedVariant?.label}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2.5" role="group" aria-label={`Select ${product.optionName}`}>
                  {(variants || []).map((variant) => {
                    const active = selectedVariant?.id === variant.id;
                    const out = variant.stock <= 0;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setQuantity(1);
                        }}
                        disabled={out}
                        aria-pressed={active}
                        className={`min-w-[72px] px-4 py-2.5 border font-label-technical text-[10px] uppercase tracking-[0.15em] transition-all duration-300 ${
                          active
                            ? 'border-primary bg-primary text-on-primary font-bold'
                            : 'border-outline/30 text-on-surface-variant hover:border-primary/60 hover:text-primary'
                        } ${
                          out
                            ? 'opacity-35 line-through cursor-not-allowed hover:border-outline/30 hover:text-on-surface-variant'
                            : ''
                        }`}
                      >
                        {variant.label}
                      </button>
                    );
                  })}
                </div>
                <p
                  className={`mt-3 font-label-technical text-[10px] tracking-[0.15em] uppercase ${
                    isOut ? 'text-danger' : stock <= 5 ? 'text-primary' : 'text-outline'
                  }`}
                >
                  {stockLabel}
                </p>
              </div>
            ) : (
              <p
                className={`mb-7 font-label-technical text-[10px] tracking-[0.15em] uppercase ${
                  isOut ? 'text-danger' : stock <= 5 ? 'text-primary' : 'text-outline'
                }`}
              >
                {stockLabel}
              </p>
            )}

            {/* Quantity + CTAs */}
            <div className="space-y-3 mb-8">
              <div className="flex flex-col sm:flex-row gap-3">
                <QuantityStepper
                  value={quantity}
                  onChange={setQuantity}
                  max={Math.min(10, Math.max(1, stock))}
                  label="Artifact quantity"
                  className="self-start sm:self-auto"
                />
                <button
                  type="button"
                  onClick={() => handleAdd()}
                  disabled={isOut}
                  className="btn-primary flex-1 px-6 py-4 font-label-technical text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 disabled:pointer-events-none"
                >
                  <span className="material-symbols-outlined text-lg">shopping_bag</span>
                  {isOut ? 'Vault Empty' : 'Add to Manifest'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleAdd({ goToCheckout: true })}
                disabled={isOut}
                className="btn-ghost w-full px-6 py-3.5 font-label-technical text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 disabled:pointer-events-none"
              >
                <span className="material-symbols-outlined text-base">bolt</span>
                Acquire Now // Express Checkout
              </button>
            </div>

            {/* Trust markers */}
            <ul className="space-y-3 mb-8 border-y border-glass-stroke/30 py-5 font-label-technical text-[10px] tracking-wide text-on-surface-variant uppercase">
              <li className="flex items-center gap-3">
                <span className="material-symbols-outlined text-base text-primary">local_shipping</span>
                Complimentary standard courier over $250
              </li>
              <li className="flex items-center gap-3">
                <span className="material-symbols-outlined text-base text-primary">handyman</span>
                48-hour cold-tempered finish // QC logged
              </li>
              <li className="flex items-center gap-3">
                <span className="material-symbols-outlined text-base text-primary">verified_user</span>
                30-day return protocol // 2-year forge warranty
              </li>
            </ul>

            {/* Accordions */}
            <div className="border-t border-glass-stroke/40">
              {panels.map((panel) => {
                const open = openPanel === panel.id;
                return (
                  <div key={panel.id} className="border-b border-glass-stroke/40">
                    <h2>
                      <button
                        type="button"
                        onClick={() => setOpenPanel(open ? null : panel.id)}
                        aria-expanded={open}
                        aria-controls={`artifact-panel-${panel.id}`}
                        id={`artifact-tab-${panel.id}`}
                        className="w-full flex items-center justify-between gap-4 py-4 text-left font-label-technical text-[11px] uppercase tracking-[0.2em] text-on-surface hover:text-primary transition-colors"
                      >
                        {panel.title}
                        <span
                          className={`material-symbols-outlined text-lg text-primary transition-transform duration-300 ${
                            open ? 'rotate-180' : ''
                          }`}
                        >
                          expand_more
                        </span>
                      </button>
                    </h2>
                    {open ? (
                      <div
                        id={`artifact-panel-${panel.id}`}
                        role="region"
                        aria-labelledby={`artifact-tab-${panel.id}`}
                        className="pb-6 animate-fade-in"
                      >
                        {panel.content}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Related artifacts */}
        {related.length > 0 ? (
          <section className="mt-24 md:mt-32">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <span className="font-label-technical text-primary uppercase tracking-[0.3em] block mb-2 text-xs">
                  Continue the Collection
                </span>
                <h2 className="font-headline-lg text-2xl md:text-4xl text-on-surface">Adjacent Artifacts</h2>
              </div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 font-label-technical text-[10px] uppercase tracking-[0.2em] text-primary hover:opacity-80 transition-opacity"
              >
                View all artifacts
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 90} className="h-full">
                  <ProductCard product={item} />
                </Reveal>
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
