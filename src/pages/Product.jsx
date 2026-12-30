import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { getDefaultVariant, UPCOMING_DROPS } from '../data/products';
import { IS_MOCK_CHECKOUT } from '../lib/config';
import { formatMoney } from '../lib/format';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ProductCard from '../components/ProductCard';
import ProductImagePlaceholder from '../components/ProductImagePlaceholder';
import QuantityStepper from '../components/QuantityStepper';
import Reveal from '../components/Reveal';

function ArtifactNotice({ icon, label, title, message, children }) {
  return (
    <main className="page-shell relative z-10 pb-28 pt-32 md:pt-40">
      <div className="panel mx-auto max-w-2xl p-10 text-center md:p-14">
        <span className="material-symbols-outlined mb-5 text-4xl text-outline">{icon}</span>
        <p className="eyebrow">{label}</p>
        <h1 className="mb-4 mt-3 font-display text-3xl text-on-surface md:text-4xl">{title}</h1>
        <p className="mb-8 text-sm leading-relaxed text-on-surface-variant md:text-base">{message}</p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">{children}</div>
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
  // product page explaining that they are not available yet.
  const product = getProductBySlug(slug) || UPCOMING_DROPS.find((drop) => drop.slug === slug) || null;
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [openPanel, setOpenPanel] = useState('specs');
  const [lastSlug, setLastSlug] = useState(slug);

  // Reset the selection when navigating between products (state adjustment
  // during render rather than a setState-in-effect synchronization).
  if (lastSlug !== slug) {
    setLastSlug(slug);
    setSelectedVariantId(null);
    setQuantity(1);
    setOpenPanel('specs');
  }

  useDocumentTitle(
    product
      ? `${product.title} | Runekrest`
      : status === 'loading'
        ? 'Loading product | Runekrest'
        : 'Product not found | Runekrest',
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
      <main className="page-shell relative z-10 pb-24 pt-28 md:pt-36">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 xl:gap-16" aria-busy="true" aria-label="Loading product">
          <div className="lg:col-span-7">
            <div className="panel aspect-square bg-surface-container"></div>
          </div>
          <div className="space-y-4 lg:col-span-5">
            <div className="h-4 w-32 rounded bg-surface-container"></div>
            <div className="h-12 w-3/4 rounded bg-surface-container"></div>
            <div className="h-4 w-1/2 rounded bg-surface-container"></div>
            <div className="h-8 w-32 rounded bg-surface-container"></div>
            <div className="h-24 w-full rounded bg-surface-container"></div>
            <div className="h-12 w-full rounded bg-surface-container"></div>
          </div>
        </div>
      </main>
    );
  }

  if (status === 'error' && !product) {
    return (
      <ArtifactNotice
        icon="cloud_off"
        label="Catalog unavailable"
        title="The shop could not be reached"
        message={error || 'The catalog is temporarily unavailable. Please try again in a moment.'}
      >
        <button type="button" onClick={reload} className="btn-primary">
          Try again
        </button>
        <Link to="/shop" className="btn-ghost">
          Back to shop
        </Link>
      </ArtifactNotice>
    );
  }

  if (!product) {
    return (
      <ArtifactNotice
        icon="explore_off"
        label="Not found"
        title="Product not found"
        message="The link you followed doesn’t match anything in the shop. It may have been retired, or the address was mistyped."
      >
        <Link to="/shop" className="btn-primary">
          Browse the shop
        </Link>
        <Link to="/" className="btn-ghost">
          Back home
        </Link>
      </ArtifactNotice>
    );
  }

  if (product.locked) {
    return (
      <ArtifactNotice
        icon="lock"
        label={`Coming ${product.tagline}`}
        title={`${product.title} isn’t available yet`}
        message={product.description}
      >
        <Link to="/contact" className="btn-primary">
          Get notified
        </Link>
        <Link to="/shop" className="btn-ghost">
          Back to shop
        </Link>
      </ArtifactNotice>
    );
  }

  const category = categories.find((entry) => entry.id === product.category) || null;
  const price = selectedVariant?.price ?? product.price;
  const stock = selectedVariant?.stock ?? 0;
  const isOut = stock <= 0;
  const stockLabel = isOut
    ? 'Out of stock'
    : stock <= 5
      ? `Only ${stock} left`
      : 'In stock';

  const panels = [
    {
      id: 'specs',
      title: 'Specifications',
      content: (
        <dl className="divide-y divide-glass-stroke">
          {(product.specs || []).map((spec) => (
            <div key={spec.label} className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:justify-between sm:gap-6">
              <dt className="text-outline">{spec.label}</dt>
              <dd className="text-on-surface sm:text-right">{spec.value}</dd>
            </div>
          ))}
          <div className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:justify-between sm:gap-6">
            <dt className="text-outline">SKU</dt>
            <dd className="text-on-surface sm:text-right">{selectedVariant?.sku || '—'}</dd>
          </div>
        </dl>
      ),
    },
    {
      id: 'care',
      title: 'Materials & care',
      content: (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-on-surface-variant">{product.details}</p>
          <p className="text-sm leading-relaxed text-outline">Care: {product.care}</p>
        </div>
      ),
    },
    {
      id: 'dispatch',
      title: 'Shipping & returns',
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-on-surface-variant">
          <p>
            Each order is inspected and dispatched within 48 hours on business days.
            {IS_MOCK_CHECKOUT
              ? ' Checkout is currently running in demo mode.'
              : ' Payment is completed securely through our hosted payment partner.'}
          </p>
          <p>
            Standard shipping takes 4–7 business days (free over $250, otherwise $18). Express shipping takes
            1–2 business days ($36). Returns are accepted within 30 days in original condition — read the{' '}
            <Link
              to="/support#returns"
              className="text-primary underline decoration-primary/40 underline-offset-4 transition-colors duration-150 hover:decoration-primary"
            >
              returns policy
            </Link>
            .
          </p>
        </div>
      ),
    },
  ];

  return (
    <main className="page-shell relative z-10 pb-24 pt-28 md:pt-36">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-sm text-outline"
      >
        <Link to="/shop" className="transition-colors duration-150 hover:text-on-surface">
          Shop
        </Link>
        <span className="text-outline/60">/</span>
        {category ? (
          <>
            <Link
              to={`/shop?category=${category.id}`}
              className="transition-colors duration-150 hover:text-on-surface"
            >
              {category.label}
            </Link>
            <span className="text-outline/60">/</span>
          </>
        ) : null}
        <span className="text-on-surface-variant" aria-current="page">
          {product.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 xl:gap-16">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <div className="panel overflow-hidden bg-obsidian-deep">
            <div className="relative aspect-square">
              <ProductImagePlaceholder />
            </div>
          </div>
        </div>

        {/* Purchase panel */}
        <div className="lg:col-span-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
              {product.badge}
            </span>
            <span className="text-sm text-outline">{product.eyebrow}</span>
          </div>

          <h1 className="mb-2 font-display text-4xl leading-[1.05] text-on-surface md:text-5xl">
            {product.title}
          </h1>
          <p className="mb-6 text-base text-outline">{product.tagline}</p>

          <div className="mb-6 flex flex-wrap items-end gap-3">
            <span className="meta text-2xl text-primary md:text-3xl">{formatMoney(price)}</span>
            {product.compareAtPrice && product.compareAtPrice > price ? (
              <span className="meta text-base text-outline line-through">
                {formatMoney(product.compareAtPrice)}
              </span>
            ) : null}
            <span className="pb-1 text-sm text-outline sm:ml-auto">Tax and shipping calculated at checkout</span>
          </div>

          <p className="mb-8 text-base leading-relaxed text-on-surface-variant">{product.description}</p>

          {/* Options + stock */}
          {product.optionName && (variants || []).length > 1 ? (
            <div className="mb-7">
              <div className="mb-3 flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-on-surface">Select {product.optionName.toLowerCase()}</span>
                <span className="text-sm text-outline">{selectedVariant?.label}</span>
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label={`Select ${product.optionName}`}>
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
                      className={`min-w-[72px] rounded-lg border px-4 py-2 text-sm transition-colors duration-150 ${
                        active
                          ? 'border-primary bg-primary font-medium text-on-primary'
                          : 'border-glass-stroke text-on-surface-variant hover:border-outline hover:text-on-surface'
                      } ${out ? 'cursor-not-allowed line-through opacity-40' : ''}`}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
              <p
                className={`mt-3 text-sm ${
                  isOut ? 'text-danger' : stock <= 5 ? 'text-primary' : 'text-outline'
                }`}
              >
                {stockLabel}
              </p>
            </div>
          ) : (
            <p
              className={`mb-7 text-sm ${
                isOut ? 'text-danger' : stock <= 5 ? 'text-primary' : 'text-outline'
              }`}
            >
              {stockLabel}
            </p>
          )}

          {/* Quantity + actions */}
          <div className="mb-8 space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <QuantityStepper
                value={quantity}
                onChange={setQuantity}
                max={Math.min(10, Math.max(1, stock))}
                label="Quantity"
                className="self-start sm:self-auto"
              />
              <button
                type="button"
                onClick={() => handleAdd()}
                disabled={isOut}
                className="btn-primary flex-1 disabled:pointer-events-none"
              >
                <span className="material-symbols-outlined text-lg">shopping_bag</span>
                {isOut ? 'Out of stock' : 'Add to cart'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleAdd({ goToCheckout: true })}
              disabled={isOut}
              className="btn-ghost w-full disabled:pointer-events-none"
            >
              <span className="material-symbols-outlined text-base">bolt</span>
              Buy now
            </button>
          </div>

          {/* Trust markers */}
          <ul className="mb-8 space-y-3 border-y border-glass-stroke py-5 text-sm text-on-surface-variant">
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-base text-outline">local_shipping</span>
              Free standard shipping over $250
            </li>
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-base text-outline">handyman</span>
              Inspected by hand before dispatch
            </li>
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-base text-outline">verified_user</span>
              30-day returns · Two-year warranty
            </li>
          </ul>

          {/* Accordions */}
          <div className="border-t border-glass-stroke">
            {panels.map((panel) => {
              const open = openPanel === panel.id;
              return (
                <div key={panel.id} className="border-b border-glass-stroke">
                  <h2>
                    <button
                      type="button"
                      onClick={() => setOpenPanel(open ? null : panel.id)}
                      aria-expanded={open}
                      aria-controls={`product-panel-${panel.id}`}
                      id={`product-tab-${panel.id}`}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-on-surface transition-colors duration-150 hover:text-primary"
                    >
                      {panel.title}
                      <span
                        className={`material-symbols-outlined text-lg text-outline transition-transform duration-200 ${
                          open ? 'rotate-180' : ''
                        }`}
                      >
                        expand_more
                      </span>
                    </button>
                  </h2>
                  {open ? (
                    <div
                      id={`product-panel-${panel.id}`}
                      role="region"
                      aria-labelledby={`product-tab-${panel.id}`}
                      className="animate-fade-in pb-6"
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

      {/* Related products */}
      {related.length > 0 ? (
        <section className="mt-24 md:mt-32">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-glass-stroke pb-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Continue exploring</p>
              <h2 className="mt-3 font-display text-2xl text-on-surface md:text-4xl">Related products</h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 self-start text-sm text-primary transition-colors duration-150 hover:text-on-surface md:self-auto"
            >
              View all products
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, index) => (
              <Reveal key={item.id} delay={index * 80} className="h-full">
                <ProductCard product={item} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
