import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { UPCOMING_DROPS } from '../data/products';
import { assetUrl } from '../lib/config';
import { formatMoney } from '../lib/format';
import useDocumentTitle from '../hooks/useDocumentTitle';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import Reveal from '../components/Reveal';
import ProductImagePlaceholder from '../components/ProductImagePlaceholder';

const moonlitCitadel = new URL('../assets/Moonlit-Citadel-Over-the-Misty-Valley.png', import.meta.url).href;

const AUTO_ADVANCE_MS = 8000;

function HeroProductWindow({ product, status, error, reload, index, total, onPrevious, onNext, live }) {
  const controlsDisabled = status !== 'ready' || total <= 1;

  return (
    <div className="card relative flex h-[440px] w-full shrink-0 flex-col overflow-hidden bg-surface-container-low lg:w-[340px] xl:w-[350px]">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-glass-stroke px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-on-surface">Curated selection</span>
          <span className="meta text-outline">
            {total > 0 ? `${index + 1} / ${total}` : '—'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevious}
            disabled={controlsDisabled}
            aria-label="Show previous product"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-glass-stroke text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-base">chevron_left</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={controlsDisabled}
            aria-label="Show next product"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-glass-stroke text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-base">chevron_right</span>
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col" aria-live={live ? 'polite' : 'off'}>
        {status === 'loading' ? (
          <div className="flex h-full flex-col" aria-label="Loading curated product">
            <div className="min-h-0 flex-1 bg-surface-container"></div>
            <div className="h-[184px] shrink-0 space-y-3 border-t border-glass-stroke p-5">
              <div className="h-3 w-1/3 rounded bg-surface-container"></div>
              <div className="h-5 w-2/3 rounded bg-surface-container"></div>
              <div className="h-3 w-full rounded bg-surface-container"></div>
            </div>
          </div>
        ) : status === 'error' ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <span className="material-symbols-outlined mb-2 text-2xl text-outline">cloud_off</span>
            <p className="font-display text-lg text-on-surface">Could not load the catalog</p>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">{error}</p>
            <button type="button" onClick={reload} className="btn-primary mt-4 px-5 py-2.5 text-sm">
              Try again
            </button>
          </div>
        ) : product ? (
          product.locked ? (
            <article key={product.id} className="group flex h-full flex-col">
              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden border-b border-glass-stroke bg-surface-container">
                <div className="text-center">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-glass-stroke text-outline">
                    <span className="material-symbols-outlined text-xl">lock</span>
                  </span>
                  <p className="mt-3 text-sm text-on-surface-variant">Coming soon</p>
                </div>
                <span className="absolute left-3 top-3 rounded-md border border-glass-stroke bg-obsidian-deep/80 px-2.5 py-1 text-xs text-on-surface-variant">
                  {product.eyebrow}
                </span>
                <span className="absolute right-3 top-3 rounded-md border border-glass-stroke bg-obsidian-deep/80 px-2.5 py-1 text-xs text-outline">
                  {product.badge}
                </span>
              </div>
              <div className="flex h-[184px] shrink-0 flex-col p-5">
                <div className="mb-2 flex min-h-[50px] items-start justify-between gap-3">
                  <h2 className="line-clamp-2 font-display text-xl leading-tight text-on-surface">{product.title}</h2>
                  <span className="meta pt-0.5 text-outline">TBA</span>
                </div>
                <p className="mb-3 line-clamp-2 h-[40px] text-xs leading-relaxed text-on-surface-variant">
                  {product.description}
                </p>
                <div className="mt-auto border-t border-glass-stroke pt-3">
                  <div className="flex h-5 items-center justify-between gap-3">
                    <span className="truncate text-xs text-outline">{product.tagline}</span>
                    <Link
                      to="/contact"
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary transition-colors duration-150 hover:text-on-surface"
                    >
                      Notify me
                      <span className="material-symbols-outlined text-sm">north_east</span>
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ) : (
            <Link key={product.id} to={`/product/${product.slug}`} className="group flex h-full flex-col">
              <div className="relative min-h-0 flex-1 overflow-hidden border-b border-glass-stroke">
                <ProductImagePlaceholder />
                <span className="absolute left-3 top-3 rounded-md border border-glass-stroke bg-obsidian-deep/80 px-2.5 py-1 text-xs text-on-surface-variant">
                  {product.eyebrow}
                </span>
              </div>
              <div className="flex h-[184px] shrink-0 flex-col p-5">
                <div className="mb-2 flex min-h-[50px] items-start justify-between gap-3">
                  <h2 className="line-clamp-2 font-display text-xl leading-tight text-on-surface transition-colors duration-150 group-hover:text-primary">
                    {product.title}
                  </h2>
                  <span className="meta whitespace-nowrap pt-0.5 text-primary">{formatMoney(product.price)}</span>
                </div>
                <p className="mb-3 line-clamp-2 h-[40px] text-xs leading-relaxed text-on-surface-variant">
                  {product.description}
                </p>
                <div className="mt-auto border-t border-glass-stroke pt-3">
                  <div className="flex h-5 items-center justify-between gap-3">
                    <span className="truncate text-xs text-outline">{product.tagline}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary">
                      View
                      <span className="material-symbols-outlined text-sm transition-transform duration-150 group-hover:translate-x-0.5">
                        arrow_forward
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          )
        ) : (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <p className="mb-4 font-display text-lg text-on-surface">New artifacts coming soon</p>
            <Link to="/shop" className="btn-primary px-5 py-2.5 text-sm">
              Browse the archive
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  useDocumentTitle('Runekrest | Modern Precision. Ancient Soul.');
  const { products, status, error, reload } = useCatalog();

  // Scope the stronger section-snap behaviour to the homepage only.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('home-snap-root');
    return () => root.classList.remove('home-snap-root');
  }, []);

  const [activeProduct, setActiveProduct] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  const featured = useMemo(() => {
    const buyable = products.filter((product) => product.featured);
    return [...buyable, ...UPCOMING_DROPS].sort(
      (a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99),
    );
  }, [products]);

  const total = featured.length;
  const currentIndex = total > 0 ? activeProduct % total : 0;
  const currentProduct = total > 0 ? featured[currentIndex] : null;
  const autoAdvancePaused =
    isPaused || isHovered || isFocusWithin || prefersReducedMotion || total <= 1 || status !== 'ready';

  useEffect(() => {
    if (autoAdvancePaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveProduct((index) => (index + 1) % total);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [autoAdvancePaused, total, currentIndex]);

  const goToProduct = (index) => {
    if (total <= 0) return;
    setActiveProduct(((index % total) + total) % total);
  };
  const showPrevious = () => goToProduct(currentIndex - 1);
  const showNext = () => goToProduct(currentIndex + 1);

  return (
    <div className="home-snap relative">
      {/* Hero with embedded one-product Curated Selection window */}
      <section
        className="relative min-h-screen w-full overflow-hidden bg-obsidian-deep"
        role="region"
        aria-roledescription="carousel"
        aria-label="Runekrest highlights"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsFocusWithin(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setIsFocusWithin(false);
        }}
      >
        <div className="absolute inset-0 z-0">
          <img
            alt="Moonlit citadel over a misty valley"
            className="h-full w-full scale-105 object-cover grayscale brightness-[0.45]"
            src={moonlitCitadel}
          />
          <div className="absolute inset-0 bg-obsidian-deep/45"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-deep via-obsidian-deep/20 to-obsidian-deep/40"></div>
        </div>

        <div className="page-shell relative z-10 flex min-h-screen flex-col justify-center gap-10 pb-28 pt-28 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:py-28">
          <div className="max-w-2xl">
            <p className="eyebrow text-primary">New drop · Vol. I</p>

            <h1 className="mt-4 max-w-2xl select-none font-display text-5xl font-medium leading-[1.05] tracking-tight text-on-surface md:text-7xl">
              Modern precision.
              <br />
              <span className="text-primary">Ancient soul.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-on-surface-variant md:text-lg">
              Engineering forged in older traditions. We craft technical artifacts that bridge the gap between the
              ethereal and the industrial.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/shop" className="btn-primary h-12 px-6 text-base">
                Shop now
              </Link>
              <Link to="/about" className="btn-ghost h-12 px-6 text-base">
                About the studio
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-on-surface-variant">
              <span className="inline-flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-outline">local_shipping</span>
                Free shipping over $250
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-outline">verified_user</span>
                Two-year warranty
              </span>
            </div>
          </div>

          <HeroProductWindow
            product={currentProduct}
            status={status}
            error={error}
            reload={reload}
            index={currentIndex}
            total={total}
            onPrevious={showPrevious}
            onNext={showNext}
            live={autoAdvancePaused}
          />
        </div>

        {/* Carousel controls */}
        <div className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 md:gap-3">
          <button
            type="button"
            onClick={showPrevious}
            disabled={total <= 1 || status !== 'ready'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-glass-stroke bg-obsidian-deep/85 text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Show previous product"
          >
            <span className="material-symbols-outlined text-lg">chevron_left</span>
          </button>

          <div className="flex h-10 items-center gap-2 rounded-lg border border-glass-stroke bg-obsidian-deep/85 px-3">
            {featured.map((product, index) => (
              <button
                key={product.id}
                type="button"
                onClick={() => goToProduct(index)}
                aria-label={`Show product ${index + 1}: ${product.title}`}
                aria-current={currentIndex === index ? 'true' : undefined}
                className={`h-2 w-2 rounded-full transition-colors duration-150 ${
                  currentIndex === index ? 'bg-primary' : 'bg-outline/50 hover:bg-outline'
                }`}
              />
            ))}
          </div>

          {!prefersReducedMotion ? (
            <button
              type="button"
              onClick={() => setIsPaused((paused) => !paused)}
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
              aria-pressed={isPaused}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-glass-stroke bg-obsidian-deep/85 text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-lg">{isPaused ? 'play_arrow' : 'pause'}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={showNext}
            disabled={total <= 1 || status !== 'ready'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-glass-stroke bg-obsidian-deep/85 text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Show next product"
          >
            <span className="material-symbols-outlined text-lg">chevron_right</span>
          </button>
        </div>
      </section>

      {/* Brand Statement */}
      <section className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-background py-32">
        <Reveal className="page-shell relative z-10 flex flex-col items-center text-center">
          <p className="eyebrow">Our craft</p>
          <blockquote className="mt-6 max-w-3xl font-display text-3xl font-medium leading-tight text-on-surface md:text-5xl">
            Built for the modern age. Forged in older traditions.
          </blockquote>
          <p className="mt-8 text-sm text-outline">Runekrest — Lofoten, Norway</p>
        </Reveal>
      </section>

      {/* About Teaser */}
      <section className="flex min-h-screen flex-col justify-center bg-obsidian-deep py-32">
        <div className="page-shell grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">Our philosophy</p>
            <h2 className="mt-4 font-display text-3xl font-medium leading-tight text-on-surface md:text-5xl">
              The intersection of rune and machine.
            </h2>
            <p className="mt-6 text-base leading-relaxed text-on-surface-variant md:text-lg">
              We believe the future belongs to those who remember the past. Runekrest is an engineering studio dedicated
              to crafting objects of permanence in a world of obsolescence. Every item is treated as an artifact —
              measured, calibrated, and forged to endure.
            </p>
            <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-glass-stroke pt-6">
              <div>
                <dt className="text-sm font-medium text-on-surface">Precision</dt>
                <dd className="mt-1 text-sm text-outline">Measured twice, machined once</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-on-surface">Lore</dt>
                <dd className="mt-1 text-sm text-outline">Older hands, older marks</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-on-surface">Utility</dt>
                <dd className="mt-1 text-sm text-outline">Made to be used for years</dd>
              </div>
            </dl>
            <div className="mt-10">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors duration-150 hover:text-on-surface"
              >
                More about the studio
                <span className="material-symbols-outlined text-base">north_east</span>
              </Link>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-6 lg:col-start-7" delay={80}>
            <div className="overflow-hidden rounded-2xl border border-glass-stroke bg-surface-container-low">
              <img
                className="h-[320px] w-full object-cover md:h-[480px]"
                alt="Runekrest workshop overlooking the mountains"
                src={assetUrl('/images/workshop.jpg')}
                loading="lazy"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
