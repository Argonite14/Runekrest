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

const HOME_CATEGORIES = ['apparel', 'technology', 'lifestyle'];
const AUTO_ADVANCE_MS = 8000;

function HeroProductWindow({ product, status, error, reload, index, total, onPrevious, onNext, live }) {
  const controlsDisabled = status !== 'ready' || total <= 1;

  return (
    <div className="glass-panel relative flex h-[440px] w-full shrink-0 flex-col overflow-hidden lg:w-[320px] xl:w-[350px]">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-glass-stroke bg-obsidian-deep/50 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse"></span>
          <span className="font-label-technical text-[10px] uppercase tracking-[0.22em] text-primary">
            Curated Selection
          </span>
          <span className="font-label-technical text-[9px] tracking-[0.15em] text-outline">
            {total > 0 ? `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}` : '-- / --'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevious}
            disabled={controlsDisabled}
            aria-label="Show previous product"
            className="inline-flex h-7 w-7 items-center justify-center border border-glass-stroke text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-base select-none">chevron_left</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={controlsDisabled}
            aria-label="Show next product"
            className="inline-flex h-7 w-7 items-center justify-center border border-glass-stroke text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-base select-none">chevron_right</span>
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col" aria-live={live ? 'polite' : 'off'}>
        {status === 'loading' ? (
          <div className="flex h-full flex-col animate-pulse" aria-label="Loading curated product">
            <div className="min-h-0 flex-1 bg-surface-container"></div>
            <div className="h-[184px] shrink-0 space-y-3 border-t border-glass-stroke p-5">
              <div className="h-3 w-1/3 bg-surface-container"></div>
              <div className="h-5 w-2/3 bg-surface-container"></div>
              <div className="h-3 w-full bg-surface-container"></div>
            </div>
          </div>
        ) : status === 'error' ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <span className="material-symbols-outlined text-3xl text-primary/70 mb-2">cloud_off</span>
            <p className="font-headline-lg text-lg text-on-surface mb-2">Archives out of reach</p>
            <p className="font-label-technical text-[9px] text-on-surface-variant tracking-wide mb-4">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="btn-primary px-6 py-2.5 font-label-technical text-[10px] uppercase tracking-widest"
            >
              Retry Connection
            </button>
          </div>
        ) : product ? (
          product.locked ? (
            <article key={product.id} className="group flex h-full flex-col">
              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden border-b border-glass-stroke bg-surface-container">
                <div className="absolute inset-0 technical-grid opacity-40 pointer-events-none"></div>
                <div className="relative text-center">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-glass-stroke text-outline/60 transition-colors duration-500 group-hover:border-primary/60 group-hover:text-primary">
                    <span className="material-symbols-outlined text-2xl">lock</span>
                  </span>
                  <p className="mt-3 font-label-technical text-[9px] uppercase tracking-[0.25em] text-outline/60">
                    Decryption Required
                  </p>
                </div>
                <div className="absolute left-3 top-3 border border-glass-stroke bg-obsidian-deep/70 px-2.5 py-1 backdrop-blur-md">
                  <span className="font-label-technical text-[8px] uppercase tracking-[0.18em] text-primary">
                    {product.eyebrow}
                  </span>
                </div>
                <div className="absolute right-3 top-3 rounded-full border border-glass-stroke bg-obsidian-deep/70 px-2.5 py-1 backdrop-blur-md">
                  <span className="font-label-technical text-[8px] uppercase tracking-wider text-outline">
                    {product.badge}
                  </span>
                </div>
              </div>
              <div className="flex h-[184px] shrink-0 flex-col p-5">
                <div className="mb-2 flex min-h-[50px] items-start justify-between gap-3">
                  <h2 className="line-clamp-2 font-headline-lg text-xl leading-tight text-on-surface">{product.title}</h2>
                  <span className="pt-0.5 font-label-technical text-sm text-outline">TBA</span>
                </div>
                <p className="mb-3 line-clamp-2 h-[40px] font-body-md text-xs leading-relaxed text-on-surface-variant">
                  {product.description}
                </p>
                <div className="technical-divider mb-3 mt-auto opacity-70"></div>
                <div className="flex h-5 items-center justify-between gap-3">
                  <span className="truncate font-label-technical text-[10px] uppercase tracking-wider text-outline">
                    {product.tagline}
                  </span>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap font-label-technical text-[10px] uppercase tracking-widest text-primary transition-opacity hover:opacity-80"
                  >
                    Notify Me
                    <span className="material-symbols-outlined text-sm transition-transform duration-300 group-hover:translate-x-0.5">
                      north_east
                    </span>
                  </Link>
                </div>
              </div>
            </article>
          ) : (
            <Link key={product.id} to={`/product/${product.slug}`} className="group flex h-full flex-col">
              <div className="relative min-h-0 flex-1 overflow-hidden border-b border-glass-stroke">
                <ProductImagePlaceholder className="transition-transform duration-700 ease-out group-hover:scale-105" />
                <div className="absolute left-3 top-3 border border-glass-stroke bg-obsidian-deep/70 px-2.5 py-1 backdrop-blur-md">
                  <span className="font-label-technical text-[8px] uppercase tracking-[0.18em] text-primary">
                    {product.eyebrow}
                  </span>
                </div>
              </div>
              <div className="flex h-[184px] shrink-0 flex-col p-5">
                <div className="mb-2 flex min-h-[50px] items-start justify-between gap-3">
                  <h2 className="line-clamp-2 font-headline-lg text-xl leading-tight text-on-surface transition-colors duration-300 group-hover:text-primary">
                    {product.title}
                  </h2>
                  <span className="whitespace-nowrap pt-0.5 font-label-technical text-sm text-primary">
                    {formatMoney(product.price)}
                  </span>
                </div>
                <p className="mb-3 line-clamp-2 h-[40px] font-body-md text-xs leading-relaxed text-on-surface-variant">
                  {product.description}
                </p>
                <div className="technical-divider mb-3 mt-auto opacity-70"></div>
                <div className="flex h-5 items-center justify-between gap-3">
                  <span className="truncate font-label-technical text-[10px] uppercase tracking-wider text-outline">
                    {product.tagline}
                  </span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-label-technical text-[10px] uppercase tracking-widest text-primary">
                    View Artifact
                    <span className="material-symbols-outlined text-sm transition-transform duration-300 group-hover:translate-x-0.5">
                      arrow_forward_ios
                    </span>
                  </span>
                </div>
              </div>
            </Link>
          )
        ) : (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <p className="mb-4 font-headline-lg text-lg text-on-surface">New artifacts coming soon</p>
            <Link
              to="/shop"
              className="btn-primary inline-flex px-6 py-2.5 font-label-technical text-[10px] uppercase tracking-widest"
            >
              Browse the Archives
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  useDocumentTitle('Runekrest | Modern Precision. Ancient Soul.');
  const { products, status, error, reload, getCategory } = useCatalog();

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
    <div className="relative">
      <div className="absolute inset-0 noise-bg pointer-events-none"></div>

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
            alt="Moonlit Citadel Over the Misty Valley"
            className="h-full w-full scale-105 object-cover grayscale brightness-[0.4]"
            src={moonlitCitadel}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-deep via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-container-max flex-col justify-center gap-10 px-6 pb-28 pt-28 md:px-margin-desktop lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-obsidian-deep/80 border border-glass-stroke px-4 py-1.5 rounded-full mb-8 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              <span className="font-label-technical text-[10px] text-primary uppercase tracking-[0.2em]">New Drop — Vol. I</span>
            </div>

            <h1 className="font-headline-lg-mobile md:font-display-lg text-[42px] md:text-display-lg text-on-surface mb-6 max-w-3xl leading-[1.1] select-none">
              Modern Precision. <br />
              <span className="italic font-accent-italic text-primary">Ancient Soul.</span>
            </h1>

            <p className="font-body-md text-on-surface-variant max-w-lg mb-10 leading-relaxed text-sm md:text-base">
              Engineering forged in older traditions. We craft technical artifacts that bridge the gap between the ethereal and the industrial.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/shop"
                className="btn-primary px-10 py-4 font-label-technical text-center uppercase tracking-widest text-xs md:text-sm"
              >
                Shop Now
              </Link>
              <Link
                to="/about"
                className="border border-outline/30 px-10 py-4 font-label-technical text-center text-on-surface uppercase tracking-widest text-xs md:text-sm hover:bg-surface-variant/20 transition-all backdrop-blur-sm"
              >
                The Lore
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 font-label-technical text-[10px] uppercase tracking-[0.2em] text-outline/70">
              <span className="inline-flex items-center gap-2">
                <span className="material-symbols-outlined text-sm text-primary">local_shipping</span>
                Complimentary courier over $250
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="material-symbols-outlined text-sm text-primary">verified_user</span>
                Forged warranty // 2 years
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

        {/* Technical Coordinate Decorations */}
        <div className="absolute bottom-24 left-6 z-10 hidden lg:block md:left-16">
          <div className="font-label-technical text-[10px] text-outline/50 space-y-1 select-none">
            <p>LAT: 64.1265° N</p>
            <p>LON: 21.8174° W</p>
          </div>
        </div>

        {/* Carousel controls */}
        <div className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 md:gap-3">
          <button
            type="button"
            onClick={showPrevious}
            disabled={total <= 1 || status !== 'ready'}
            className="inline-flex h-11 w-11 items-center justify-center border border-glass-stroke bg-obsidian-deep/70 text-primary backdrop-blur-md transition-colors duration-300 hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Show previous product"
          >
            <span className="material-symbols-outlined text-xl select-none">chevron_left</span>
          </button>

          <div className="flex h-11 items-center gap-2 border border-glass-stroke bg-obsidian-deep/70 px-3 backdrop-blur-md">
            {featured.map((product, index) => (
              <button
                key={product.id}
                type="button"
                onClick={() => goToProduct(index)}
                aria-label={`Show product ${index + 1}: ${product.title}`}
                aria-current={currentIndex === index ? 'true' : undefined}
                className={`h-2 transition-all duration-300 ${
                  currentIndex === index ? 'w-7 bg-primary' : 'w-2 bg-outline/50 hover:bg-primary/70'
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
              className="inline-flex h-11 w-11 items-center justify-center border border-glass-stroke bg-obsidian-deep/70 text-primary backdrop-blur-md transition-colors duration-300 hover:bg-primary/10"
            >
              <span className="material-symbols-outlined text-xl select-none">
                {isPaused ? 'play_arrow' : 'pause'}
              </span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={showNext}
            disabled={total <= 1 || status !== 'ready'}
            className="inline-flex h-11 w-11 items-center justify-center border border-glass-stroke bg-obsidian-deep/70 text-primary backdrop-blur-md transition-colors duration-300 hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Show next product"
          >
            <span className="material-symbols-outlined text-xl select-none">chevron_right</span>
          </button>
        </div>
      </section>

      {/* Brand Statement */}
      <section className="relative py-32 bg-obsidian-deep overflow-hidden">
        <div className="noise-bg"></div>
        <Reveal className="px-6 md:px-margin-desktop max-w-container-max mx-auto relative z-10 flex flex-col items-center text-center">
          <div className="flex items-center gap-4 mb-12">
            <div className="w-12 h-px bg-primary/30"></div>
            <span className="material-symbols-outlined text-primary select-none">join_right</span>
            <div className="w-12 h-px bg-primary/30"></div>
          </div>

          <h2 className="font-headline-lg text-2xl md:text-5xl text-on-surface leading-tight max-w-4xl italic font-accent-italic mb-12 select-none">
            &quot;Built for the modern age. <br className="hidden md:block" /> Forged in older traditions.&quot;
          </h2>

          <div className="flex items-center gap-4">
            <div className="w-12 h-px bg-primary/30"></div>
            <span className="material-symbols-outlined text-primary select-none">join_left</span>
            <div className="w-12 h-px bg-primary/30"></div>
          </div>

          <div className="mt-16 flex flex-col items-center gap-4">
            <span className="font-label-technical text-[10px] text-outline uppercase tracking-[0.4em] select-none">Calibration Code: 77-89-X</span>
            <div className="w-px h-16 bg-gradient-to-b from-primary to-transparent"></div>
          </div>
        </Reveal>
      </section>

      {/* Categories Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3">
        {HOME_CATEGORIES.map((categoryId, index) => {
          const category = getCategory(categoryId);
          if (!category) return null;
          return (
            <Link
              key={category.id}
              to={`/shop?category=${category.id}`}
              className={`group relative h-[60vh] md:h-[70vh] overflow-hidden flex items-end p-6 md:p-10 lg:p-12 border-glass-stroke/10 border-b md:border-b-0 ${
                index < HOME_CATEGORIES.length - 1 ? 'md:border-r' : ''
              }`}
            >
              <img
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 grayscale group-hover:grayscale-0 brightness-[0.65]"
                alt={`${category.label} category`}
                src={assetUrl(category.image)}
                loading="lazy"
              />
              <div className="absolute inset-0 bg-obsidian-deep/45 group-hover:bg-obsidian-deep/20 transition-colors"></div>
              <div className="relative z-10 w-full">
                <span className="font-label-technical text-primary uppercase tracking-[0.4em] mb-2 block text-[10px] md:text-xs">
                  Category {String(index + 1).padStart(2, '0')} // {category.tagline}
                </span>
                <h3 className="font-display-lg text-3xl md:text-5xl text-on-surface mb-6 select-none">{category.label}</h3>
                <div className="technical-divider mb-8 w-3/4 opacity-50"></div>
                <div className="flex items-center gap-4 text-primary font-label-technical uppercase tracking-widest text-xs md:text-sm">
                  {category.accent}
                  <span className="material-symbols-outlined transition-transform group-hover:translate-x-2 select-none">
                    arrow_right_alt
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      {/* About Teaser */}
      <section className="py-32 bg-surface">
        <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center">
          <Reveal className="lg:col-span-5 mb-12 lg:mb-0">
            <span className="font-label-technical text-primary uppercase tracking-[0.3em] block mb-6 text-xs">Our Philosophy</span>
            <h2 className="font-headline-lg text-3xl md:text-5xl text-on-surface mb-8 leading-tight">
              The intersection of <span className="italic font-accent-italic">Rune</span> and <span className="italic font-accent-italic">Machine.</span>
            </h2>
            <p className="font-body-md text-on-surface-variant mb-10 leading-relaxed text-sm md:text-lg">
              We believe the future belongs to those who remember the past. Runekrest is an engineering studio dedicated to crafting objects of permanence in a world of obsolescence. Every item is treated as an artifact—measured, calibrated, and forged to endure.
            </p>
            <div className="flex items-center gap-10 select-none">
              <div className="text-center">
                <span className="block font-display-lg text-2xl md:text-3xl text-primary mb-1">01</span>
                <span className="font-label-technical text-[10px] text-outline uppercase">Precision</span>
              </div>
              <div className="text-center">
                <span className="block font-display-lg text-2xl md:text-3xl text-primary mb-1">02</span>
                <span className="font-label-technical text-[10px] text-outline uppercase">Lore</span>
              </div>
              <div className="text-center">
                <span className="block font-display-lg text-2xl md:text-3xl text-primary mb-1">03</span>
                <span className="font-label-technical text-[10px] text-outline uppercase">Utility</span>
              </div>
            </div>
            <div className="mt-12">
              <Link to="/about" className="inline-flex items-center gap-3 font-label-technical text-primary uppercase tracking-widest text-xs hover:opacity-80 transition-opacity">
                Learn about the forge <span className="material-symbols-outlined text-sm select-none">north_east</span>
              </Link>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-6 lg:col-start-7 relative" delay={100}>
            <div className="absolute -top-4 -left-4 w-12 md:w-24 h-12 md:h-24 border-t border-l border-primary opacity-30"></div>
            <div className="absolute -bottom-4 -right-4 w-12 md:w-24 h-12 md:h-24 border-b border-r border-primary opacity-30"></div>
            <div className="glass-panel p-4">
              <img
                className="w-full h-[350px] md:h-[500px] object-cover grayscale brightness-75"
                alt="Runekrest workshop overlooking the mountains"
                src={assetUrl('/images/workshop.jpg')}
                loading="lazy"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Decorative Technical Divider */}
      <div className="max-w-container-max mx-auto px-6 md:px-margin-desktop opacity-20 py-8 select-none">
        <div className="flex items-center justify-between font-label-technical text-[8px] tracking-[0.5em] text-outline mb-2">
          <span>START_GRID_REF</span>
          <span>END_GRID_REF</span>
        </div>
        <div className="technical-divider"></div>
      </div>
    </div>
  );
}
