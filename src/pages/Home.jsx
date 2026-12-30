import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { UPCOMING_DROPS } from '../data/products';
import { assetUrl } from '../lib/config';
import { formatMoney } from '../lib/format';
import useDocumentTitle from '../hooks/useDocumentTitle';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import Reveal from '../components/Reveal';
import UpcomingCard from '../components/UpcomingCard';
import ProductImagePlaceholder from '../components/ProductImagePlaceholder';

const moonlitCitadel = new URL('../assets/Moonlit-Citadel-Over-the-Misty-Valley.png', import.meta.url).href;

const HOME_CATEGORIES = ['apparel', 'technology', 'lifestyle'];
const SLIDE_COUNT = 2;
const AUTO_ADVANCE_MS = 8000;

export default function Home() {
  useDocumentTitle('Runekrest | Modern Precision. Ancient Soul.');
  const { products, status, error, reload, getCategory } = useCatalog();

  const [activeSlide, setActiveSlide] = useState(0);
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

  const autoAdvancePaused = isPaused || isHovered || isFocusWithin || prefersReducedMotion;

  useEffect(() => {
    if (autoAdvancePaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((slide) => (slide + 1) % SLIDE_COUNT);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [autoAdvancePaused, activeSlide]);

  const goToSlide = (index) => setActiveSlide(((index % SLIDE_COUNT) + SLIDE_COUNT) % SLIDE_COUNT);
  const showPrevious = () => setActiveSlide((slide) => (slide - 1 + SLIDE_COUNT) % SLIDE_COUNT);
  const showNext = () => setActiveSlide((slide) => (slide + 1) % SLIDE_COUNT);

  return (
    <div className="relative">
      <div className="absolute inset-0 noise-bg pointer-events-none"></div>

      {/* Main Home Carousel: hero + Curated Selection */}
      <section
        className="relative h-screen min-h-[600px] w-full overflow-hidden bg-obsidian-deep"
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
        <div
          className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
          aria-live={autoAdvancePaused ? 'polite' : 'off'}
        >
          {/* Slide 1: Main hero */}
          <div
            role="group"
            aria-roledescription="slide"
            aria-label="Slide 1 of 2: Modern Precision, Ancient Soul"
            aria-hidden={activeSlide !== 0}
            inert={activeSlide !== 0 ? true : undefined}
            className="relative h-full w-full shrink-0 overflow-hidden"
          >
            <div className="absolute inset-0 z-0">
              <img
                alt="Moonlit Citadel Over the Misty Valley"
                className="w-full h-full object-cover grayscale brightness-[0.4] scale-105"
                src={moonlitCitadel}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-deep via-transparent to-transparent"></div>
            </div>

            <div className="relative z-10 h-full flex items-center px-6 md:px-margin-desktop max-w-container-max mx-auto w-full">
              <div>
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
            </div>

            {/* Technical Coordinate Decorations */}
            <div className="absolute left-6 md:left-16 bottom-24 hidden sm:block">
              <div className="font-label-technical text-[10px] text-outline/50 space-y-1 select-none">
                <p>LAT: 64.1265° N</p>
                <p>LON: 21.8174° W</p>
              </div>
            </div>
          </div>

          {/* Slide 2: Curated Selection */}
          <div
            role="group"
            aria-roledescription="slide"
            aria-label="Slide 2 of 2: Curated Selection"
            aria-hidden={activeSlide !== 1}
            inert={activeSlide !== 1 ? true : undefined}
            className="relative h-full w-full shrink-0 overflow-y-auto scroll-hide bg-surface"
          >
            <div className="relative min-h-full flex flex-col justify-center px-6 md:px-margin-desktop max-w-container-max mx-auto w-full py-24 md:py-28">
              <div className="text-center mb-8 md:mb-10">
                <span className="font-label-technical text-primary uppercase tracking-[0.3em] block mb-2 text-xs">Technical Artifacts</span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">Curated Selection</h2>
              </div>

              {status === 'loading' ? (
                <div className="flex gap-gutter overflow-hidden" aria-label="Loading curated artifacts">
                  {[0, 1, 2].map((index) => (
                    <div
                      key={index}
                      className="glass-panel w-[260px] sm:w-[280px] xl:w-[calc((100%-72px)/4)] flex-shrink-0 animate-pulse"
                    >
                      <div className="aspect-[4/5] bg-surface-container"></div>
                      <div className="p-6 space-y-4">
                        <div className="h-4 w-1/2 bg-surface-container"></div>
                        <div className="h-3 w-3/4 bg-surface-container"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : status === 'error' ? (
                <div className="glass-panel p-8 md:p-10 text-center max-w-xl mx-auto">
                  <span className="material-symbols-outlined text-4xl text-primary/70 mb-4">cloud_off</span>
                  <p className="font-headline-lg text-xl text-on-surface mb-3">The archives are out of reach</p>
                  <p className="font-label-technical text-[10px] text-on-surface-variant tracking-wide mb-6">{error}</p>
                  <button type="button" onClick={reload} className="btn-primary px-8 py-3 font-label-technical text-xs uppercase tracking-widest">
                    Retry Connection
                  </button>
                </div>
              ) : (
                <div className="flex gap-gutter overflow-x-auto scroll-hide pb-2 snap-x snap-mandatory">
                  {featured.map((product) => {
                    const cardClass =
                      'w-[260px] sm:w-[280px] xl:w-[calc((100%-72px)/4)] flex-shrink-0 snap-start h-auto';

                    if (product.locked) {
                      return <UpcomingCard key={product.id} drop={product} className={cardClass} />;
                    }

                    return (
                      <Link
                        key={product.id}
                        to={`/product/${product.slug}`}
                        className={`${cardClass} glass-panel group cursor-pointer relative overflow-hidden flex flex-col`}
                      >
                        <div className="aspect-[4/5] overflow-hidden bg-obsidian-deep/40">
                          <ProductImagePlaceholder className="transition-transform duration-700 ease-out group-hover:scale-105" />
                        </div>

                        <div className="p-6 border-t border-glass-stroke flex-1 flex flex-col">
                          <div className="flex justify-between items-start gap-4 mb-4">
                            <div>
                              <span className="font-label-technical text-[10px] text-outline uppercase tracking-widest">
                                {product.eyebrow}
                              </span>
                              <h3 className="font-headline-lg text-xl md:text-2xl text-on-surface mt-1 group-hover:text-primary transition-colors duration-300">
                                {product.title}
                              </h3>
                            </div>
                            <span className="font-label-technical text-primary text-base md:text-lg whitespace-nowrap">
                              {formatMoney(product.price)}
                            </span>
                          </div>
                          <div className="technical-divider mb-5"></div>
                          <div className="flex justify-between items-center gap-4 mt-auto">
                            <span className="font-label-technical text-[10px] text-on-surface-variant uppercase">
                              {product.tagline}
                            </span>
                            <span className="material-symbols-outlined text-primary text-xl select-none transition-transform duration-300 group-hover:translate-x-1">
                              arrow_forward_ios
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Carousel controls */}
        <div className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 md:gap-3">
          <button
            type="button"
            onClick={showPrevious}
            className="inline-flex h-11 w-11 items-center justify-center border border-glass-stroke bg-obsidian-deep/70 text-primary backdrop-blur-md transition-colors duration-300 hover:bg-primary/10"
            aria-label="Show previous slide"
          >
            <span className="material-symbols-outlined text-xl select-none">chevron_left</span>
          </button>

          <div className="flex h-11 items-center gap-2 border border-glass-stroke bg-obsidian-deep/70 px-3 backdrop-blur-md">
            {[0, 1].map((index) => (
              <button
                key={index}
                type="button"
                onClick={() => goToSlide(index)}
                aria-label={index === 0 ? 'Show slide 1: Modern Precision' : 'Show slide 2: Curated Selection'}
                aria-current={activeSlide === index ? 'true' : undefined}
                className={`h-2 transition-all duration-300 ${
                  activeSlide === index ? 'w-7 bg-primary' : 'w-2 bg-outline/50 hover:bg-primary/70'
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
            className="inline-flex h-11 w-11 items-center justify-center border border-glass-stroke bg-obsidian-deep/70 text-primary backdrop-blur-md transition-colors duration-300 hover:bg-primary/10"
            aria-label="Show next slide"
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
