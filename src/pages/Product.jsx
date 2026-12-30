import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { getDefaultVariant, UPCOMING_DROPS } from '../data/products';
import { IS_MOCK_CHECKOUT, STORE } from '../lib/config';
import { formatMoney } from '../lib/format';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ProductCard from '../components/ProductCard';
import ProductImagePlaceholder from '../components/ProductImagePlaceholder';
import QuantityStepper from '../components/QuantityStepper';

function ObjectNotice({ label, title, message, children }) {
  return (
    <main className="page-shell relative z-10 pb-28 pt-32 md:pt-40">
      <div className="panel mx-auto max-w-2xl p-10 md:p-14">
        <h1 className="font-display text-4xl leading-tight text-ink md:text-5xl">{title}</h1>
        <p className="lede-small mt-3">{label}</p>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">{message}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">{children}</div>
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

  // Announced objects live outside the purchasable catalog, but still get a
  // page explaining that they are not available yet.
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
        ? 'Loading object | Runekrest'
        : 'Object not found | Runekrest',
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
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 xl:gap-16" aria-busy="true" aria-label="Loading object">
          <div className="lg:col-span-7">
            <div className="aspect-square border border-rule bg-paper-2"></div>
          </div>
          <div className="space-y-4 lg:col-span-5">
            <div className="h-10 w-3/4 bg-paper-2"></div>
            <div className="h-4 w-1/2 bg-paper-2"></div>
            <div className="h-8 w-28 bg-paper-2"></div>
            <div className="h-24 w-full bg-paper-2"></div>
            <div className="h-12 w-full bg-paper-2"></div>
          </div>
        </div>
      </main>
    );
  }

  if (status === 'error' && !product) {
    return (
      <ObjectNotice
        label="Catalog unavailable"
        title="The collection could not be reached"
        message={error || 'The catalog is temporarily unavailable. Please try again in a moment.'}
      >
        <button type="button" onClick={reload} className="btn-primary">
          Try again
        </button>
        <Link to="/shop" className="btn-ghost">
          Back to collection
        </Link>
      </ObjectNotice>
    );
  }

  if (!product) {
    return (
      <ObjectNotice
        label="Not found"
        title="Object not found"
        message="The link you followed doesn’t match anything in the collection. It may have been retired, or the address was mistyped."
      >
        <Link to="/shop" className="btn-primary">
          Browse the collection
        </Link>
        <Link to="/" className="btn-ghost">
          Back home
        </Link>
      </ObjectNotice>
    );
  }

  if (product.locked) {
    return (
      <ObjectNotice
        label={`Coming ${product.tagline}`}
        title={`${product.title} isn’t available yet`}
        message={product.description}
      >
        <Link to="/contact" className="btn-primary">
          Ask about availability
        </Link>
        <Link to="/shop" className="btn-ghost">
          Back to collection
        </Link>
      </ObjectNotice>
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
      : 'In stock, ready to dispatch';

  const panels = [
    {
      id: 'specs',
      title: 'Specifications',
      content: (
        <dl className="divide-y divide-rule">
          {(product.specs || []).map((spec) => (
            <div key={spec.label} className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:justify-between sm:gap-6">
              <dt className="text-muted">{spec.label}</dt>
              <dd className="text-ink sm:text-right">{spec.value}</dd>
            </div>
          ))}
          <div className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:justify-between sm:gap-6">
            <dt className="text-muted">SKU</dt>
            <dd className="text-ink sm:text-right">{selectedVariant?.sku || 'Not assigned'}</dd>
          </div>
        </dl>
      ),
    },
    {
      id: 'care',
      title: 'Materials & care',
      content: (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-muted">{product.details}</p>
          <p className="text-sm leading-relaxed text-muted">Care: {product.care}</p>
        </div>
      ),
    },
    {
      id: 'dispatch',
      title: 'Shipping & returns',
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted">
          <p>
            Each order is inspected and dispatched within 48 hours on business days.
            {IS_MOCK_CHECKOUT
              ? ' Checkout is currently running in demo mode.'
              : ' Payment is completed securely through our hosted payment partner.'}
          </p>
          <p>
            Standard delivery takes 4–7 business days (free over {formatMoney(STORE.freeShippingThreshold)},
            otherwise {formatMoney(STORE.shippingMethods[0].price)}). Express delivery takes 1–2 business days (
            {formatMoney(STORE.shippingMethods[1].price)}). Returns are accepted within 30 days in original
            condition. Read the{' '}
            <Link
              to="/support#returns"
              className="text-ink underline decoration-accent underline-offset-4 transition-colors duration-150 hover:text-accent"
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
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link to="/shop" className="transition-colors duration-150 hover:text-ink">
          Collection
        </Link>
        <span aria-hidden="true">/</span>
        {category ? (
          <>
            <Link
              to={`/shop?category=${category.id}`}
              className="transition-colors duration-150 hover:text-ink"
            >
              {category.label}
            </Link>
            <span aria-hidden="true">/</span>
          </>
        ) : null}
        <span className="text-ink" aria-current="page">
          {product.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 xl:gap-16">
        {/* Plate */}
        <div className="lg:col-span-7">
          <div className="relative aspect-square overflow-hidden border border-rule">
            <ProductImagePlaceholder />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Product photograph to be announced. Dimensions and finish are given in the specification sheet.
          </p>
        </div>

        {/* Purchase panel */}
        <div className="lg:col-span-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="tag border-ink text-ink">{product.badge}</span>
            <span className="text-sm text-muted">{product.eyebrow}</span>
          </div>

          <h1 className="mt-4 font-display text-display font-medium leading-[1.02] text-ink">{product.title}</h1>
          <p className="mt-3 text-base text-muted">{product.tagline}</p>

          <div className="mt-6 flex flex-wrap items-end gap-3 border-y border-rule py-4">
            <span className="font-display text-3xl font-medium text-ink">{formatMoney(price)}</span>
            {product.compareAtPrice && product.compareAtPrice > price ? (
              <span className="meta pb-1 text-base text-muted line-through">
                {formatMoney(product.compareAtPrice)}
              </span>
            ) : null}
            <span className="pb-1 text-sm text-muted sm:ml-auto">Tax and shipping calculated at checkout</span>
          </div>

          <p className="mt-6 text-base leading-relaxed text-ink-2">{product.description}</p>

          {/* Options + stock */}
          {product.optionName && (variants || []).length > 1 ? (
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between gap-4">
                <span className="text-sm font-semibold text-ink">Select {product.optionName.toLowerCase()}</span>
                <span className="text-sm text-muted">{selectedVariant?.label}</span>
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
                      className={`border px-4 py-2 text-sm transition-colors duration-150 ${
                        active
                          ? 'border-ink bg-ink font-semibold text-paper'
                          : 'border-rule text-ink hover:border-ink'
                      } ${out ? 'cursor-not-allowed line-through opacity-40' : ''}`}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
              <p className={`mt-3 text-sm ${isOut ? 'text-danger' : stock <= 5 ? 'text-accent' : 'text-muted'}`}>
                {stockLabel}
              </p>
            </div>
          ) : (
            <p className={`mt-8 text-sm ${isOut ? 'text-danger' : stock <= 5 ? 'text-accent' : 'text-muted'}`}>
              {stockLabel}
            </p>
          )}

          {/* Quantity + actions */}
          <div className="mb-8 mt-6 space-y-3">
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
                {isOut ? 'Out of stock' : 'Add to cart'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleAdd({ goToCheckout: true })}
              disabled={isOut}
              className="btn-ghost w-full disabled:pointer-events-none"
            >
              Buy now
            </button>
          </div>

          {/* Commitments ledger */}
          <ul className="mb-8 border-y border-rule text-sm">
            <li className="grid grid-cols-3 gap-4 border-b border-rule py-3">
              <span className="font-semibold text-ink">Shipping</span>
              <span className="col-span-2 text-muted">
                Free standard delivery over {formatMoney(STORE.freeShippingThreshold)}
              </span>
            </li>
            <li className="grid grid-cols-3 gap-4 border-b border-rule py-3">
              <span className="font-semibold text-ink">Inspection</span>
              <span className="col-span-2 text-muted">Checked by hand before dispatch</span>
            </li>
            <li className="grid grid-cols-3 gap-4 py-3">
              <span className="font-semibold text-ink">Aftercare</span>
              <span className="col-span-2 text-muted">30-day returns and a two-year warranty</span>
            </li>
          </ul>

          {/* Accordions */}
          <div className="border-t border-ink">
            {panels.map((panel) => {
              const open = openPanel === panel.id;
              return (
                <div key={panel.id} className="border-b border-rule">
                  <h2>
                    <button
                      type="button"
                      onClick={() => setOpenPanel(open ? null : panel.id)}
                      aria-expanded={open}
                      aria-controls={`product-panel-${panel.id}`}
                      id={`product-tab-${panel.id}`}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-ink transition-colors duration-150 hover:text-accent"
                    >
                      {panel.title}
                      <span aria-hidden="true" className="text-lg font-normal text-muted">
                        {open ? '−' : '+'}
                      </span>
                    </button>
                  </h2>
                  {open ? (
                    <div
                      id={`product-panel-${panel.id}`}
                      role="region"
                      aria-labelledby={`product-tab-${panel.id}`}
                      className="pb-6"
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

      {/* Related objects */}
      {related.length > 0 ? (
        <section className="mt-24 md:mt-32">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-ink pb-6 md:flex-row md:items-end">
            <h2 className="font-display text-section font-medium leading-[1.06] text-ink">More from the bench.</h2>
            <Link to="/shop" className="btn-quiet self-start md:self-auto">
              View all objects
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
