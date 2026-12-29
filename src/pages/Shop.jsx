import { useMemo } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { UPCOMING_DROPS } from '../data/products';
import ProductCard from '../components/ProductCard';
import UpcomingCard from '../components/UpcomingCard';
import Reveal from '../components/Reveal';
import useDocumentTitle from '../hooks/useDocumentTitle';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest Arrival' },
  { value: 'price-asc', label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
];

function sortBuyable(list, sort) {
  const sorted = [...list];
  if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
  else if (sort === 'newest') {
    sorted.sort((a, b) => String(b.releasedAt || '').localeCompare(String(a.releasedAt || '')));
  } else {
    sorted.sort(
      (a, b) =>
        (a.featuredRank ?? 50) - (b.featuredRank ?? 50) ||
        String(b.releasedAt || '').localeCompare(String(a.releasedAt || '')),
    );
  }
  return sorted;
}

export default function Shop() {
  useDocumentTitle('Shop the Archives | Runekrest');
  const { products, categories, status, error, reload } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = searchParams.get('category') || 'all';
  const query = searchParams.get('q') || '';
  const sortParam = searchParams.get('sort') || 'featured';
  const sort = SORT_OPTIONS.some((option) => option.value === sortParam) ? sortParam : 'featured';
  const activeCategory =
    categoryParam === 'all' || categories.some((category) => category.id === categoryParam)
      ? categoryParam
      : 'all';
  const legacyId = searchParams.get('id');

  const catalog = useMemo(() => [...products, ...UPCOMING_DROPS], [products]);

  const filtered = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matched = catalog.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (tokens.length === 0) return true;
      const category = categories.find((entry) => entry.id === item.category);
      const haystack = [
        item.title,
        item.eyebrow,
        item.badge,
        item.tagline,
        item.description,
        category?.label || '',
        item.category,
      ]
        .join(' ')
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });

    const buyable = sortBuyable(
      matched.filter((item) => !item.locked),
      sort,
    );
    const upcoming = matched.filter((item) => item.locked);
    return [...buyable, ...upcoming];
  }, [catalog, activeCategory, query, sort, categories]);

  const updateParams = (mutations) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(mutations).forEach(([key, value]) => {
      const isDefault =
        value === null ||
        value === undefined ||
        value === '' ||
        value === 'all' ||
        (key === 'sort' && value === 'featured');
      if (isDefault) next.delete(key);
      else next.set(key, value);
    });
    next.delete('id');
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => setSearchParams(new URLSearchParams(), { replace: true });

  const legacyMatch = legacyId ? products.find((product) => product.id === legacyId) : null;
  if (legacyMatch) {
    return <Navigate to={`/product/${legacyMatch.slug}`} replace />;
  }

  const activeCategoryData = categories.find((category) => category.id === activeCategory) || null;
  const hasActiveFilters = activeCategory !== 'all' || query.trim() !== '' || sort !== 'featured';

  return (
    <div className="relative">
      <div className="absolute inset-0 noise-bg pointer-events-none"></div>

      <main className="pt-28 md:pt-36 pb-24 px-6 md:px-margin-desktop max-w-container-max mx-auto relative z-10">
        {/* Page Hero */}
        <section className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <span className="font-label-technical text-xs text-primary uppercase tracking-[0.3em] block mb-4">
                Collection 001 / {activeCategoryData ? activeCategoryData.label : 'All Artifacts'}
              </span>
              <h1 className="font-display-lg text-4xl md:text-7xl text-on-surface leading-none select-none">
                The Archives
              </h1>
              <p className="mt-6 text-on-surface-variant max-w-xl font-body-md text-sm md:text-base leading-relaxed">
                {activeCategoryData
                  ? activeCategoryData.description
                  : 'A curated repository of precision instruments, technical apparel and objects of daily ritual — where ancestral geometry meets modern fabrication.'}
              </p>
            </div>
            <div className="flex flex-col md:items-end gap-2 text-left md:text-right font-label-technical text-[10px] text-outline select-none shrink-0">
              <span>LOC: NORTHERN_QUARTER</span>
              <span>CRD: 59.3293° N, 18.0686° E</span>
              <span>VAULT_STATUS: OPEN</span>
            </div>
          </div>
          <div className="technical-ruler"></div>
        </section>

        {/* Toolbar: categories, search, sort */}
        <div className="sticky top-16 md:top-20 z-30 -mx-6 md:mx-0 mb-10 px-6 md:px-5 py-4 bg-surface/90 backdrop-blur-xl border-y border-glass-stroke shadow-[0_18px_30px_-20px_rgba(0,0,0,0.9)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <nav
              aria-label="Filter artifacts by category"
              className="bg-surface-container-low/50 border border-glass-stroke p-1 rounded-full flex gap-1 overflow-x-auto scroll-hide self-start max-w-full"
            >
              {[{ id: 'all', label: 'All' }, ...categories].map((category) => {
                const active = activeCategory === category.id;
                const count = catalog.filter(
                  (item) => category.id === 'all' || item.category === category.id,
                ).length;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => updateParams({ category: category.id })}
                    aria-pressed={active}
                    className={`px-4 md:px-5 py-2 rounded-full font-label-technical text-[10px] md:text-[11px] uppercase tracking-[0.15em] whitespace-nowrap transition-all duration-300 ${
                      active
                        ? 'bg-primary text-on-primary font-bold'
                        : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    {category.label}
                    <span className={`ml-1.5 text-[9px] ${active ? 'opacity-60' : 'text-outline/70'}`}>
                      {String(count).padStart(2, '0')}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-6">
              <div className="relative flex-1 sm:w-60 sm:flex-none">
                <span className="material-symbols-outlined absolute left-0 top-1/2 -translate-y-1/2 text-lg text-outline/70 pointer-events-none">
                  search
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => updateParams({ q: event.target.value })}
                  placeholder="Search artifacts..."
                  aria-label="Search artifacts"
                  className="w-full bg-transparent border-0 border-b border-outline/30 pl-7 pr-2 py-2 font-label-technical text-[11px] tracking-wide text-on-surface placeholder:text-outline/50 focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div className="relative shrink-0">
                <label htmlFor="shop-sort" className="sr-only">
                  Sort artifacts
                </label>
                <select
                  id="shop-sort"
                  value={sort}
                  onChange={(event) => updateParams({ sort: event.target.value })}
                  className="w-full sm:w-48 appearance-none bg-transparent border-0 border-b border-outline/30 pl-0 pr-7 py-2 font-label-technical text-[11px] uppercase tracking-wider text-on-surface-variant focus:outline-none focus:border-primary cursor-pointer transition-colors"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined absolute right-0 top-1/2 -translate-y-1/2 text-lg text-primary/80 pointer-events-none">
                  expand_more
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Result meta */}
        {status === 'ready' ? (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8 font-label-technical text-[10px] uppercase tracking-[0.2em] text-outline">
            <span>
              Showing <span className="text-primary">{String(filtered.length).padStart(2, '0')}</span> //{' '}
              {String(catalog.length).padStart(2, '0')} Artifacts
              {query.trim() ? <span className="text-on-surface-variant"> // Query: &quot;{query.trim()}&quot;</span> : null}
            </span>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-primary hover:opacity-80 transition-opacity uppercase tracking-[0.2em]"
              >
                <span className="material-symbols-outlined text-sm">restart_alt</span>
                Reset Filters
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Catalog Grid */}
        {status === 'loading' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-gutter" aria-label="Loading artifacts">
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <div key={index} className="glass-panel overflow-hidden">
                <div className="aspect-[4/5] bg-surface-container animate-pulse"></div>
                <div className="p-6 space-y-4">
                  <div className="h-5 w-2/3 bg-surface-container animate-pulse"></div>
                  <div className="h-3 w-full bg-surface-container animate-pulse"></div>
                  <div className="h-3 w-4/5 bg-surface-container animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        ) : status === 'error' ? (
          <div className="glass-panel p-10 md:p-16 text-center max-w-xl mx-auto">
            <span className="material-symbols-outlined text-5xl text-primary/70 mb-4">cloud_off</span>
            <h2 className="font-headline-lg text-2xl text-on-surface mb-3">Archives out of reach</h2>
            <p className="font-label-technical text-[11px] text-on-surface-variant tracking-wide leading-relaxed mb-8">
              {error || 'The catalog could not be loaded.'}
            </p>
            <button
              type="button"
              onClick={reload}
              className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest"
            >
              Retry Connection
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-panel p-10 md:p-16 text-center max-w-xl mx-auto">
            <span className="material-symbols-outlined text-5xl text-outline/50 mb-4">search_off</span>
            <h2 className="font-headline-lg text-2xl text-on-surface mb-3">No artifacts match this query</h2>
            <p className="font-body-md text-sm text-on-surface-variant leading-relaxed mb-8">
              Try a broader term, or clear the filters to walk the full collection.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-gutter">
            {filtered.map((product, index) => (
              <Reveal key={product.id} delay={(index % 3) * 90} className="h-full">
                {product.locked ? <UpcomingCard drop={product} /> : <ProductCard product={product} />}
              </Reveal>
            ))}
          </div>
        )}

        {/* Footer technical detail */}
        <div className="mt-20 flex flex-col items-center gap-4 select-none">
          <div className="technical-ruler w-full"></div>
          <div className="flex items-center gap-8 font-label-technical text-[10px] text-primary">
            <span className="font-bold tracking-widest">PAGE_01</span>
            <span className="text-outline">/</span>
            <span className="text-outline tracking-widest">END_OF_COLLECTION</span>
          </div>
        </div>
      </main>
    </div>
  );
}
