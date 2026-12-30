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
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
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
  useDocumentTitle('Shop | Runekrest');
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
    <main className="page-shell relative z-10 pb-24 pt-28 md:pt-36">
      {/* Page header */}
      <section className="mb-10 border-b border-glass-stroke pb-10">
        <div className="max-w-2xl">
          <p className="eyebrow">{activeCategoryData ? `Collection · ${activeCategoryData.label}` : 'Collection'}</p>
          <h1 className="mt-4 font-display text-4xl leading-[1.05] text-on-surface md:text-6xl">The archives</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-on-surface-variant">
            {activeCategoryData
              ? activeCategoryData.description
              : 'Precision instruments, technical apparel and objects of daily ritual — where ancestral geometry meets modern fabrication.'}
          </p>
        </div>
      </section>

      {/* Toolbar: categories, search, sort */}
      <div className="sticky top-16 z-30 -mx-6 mb-8 border-b border-glass-stroke bg-background/95 px-6 py-4 backdrop-blur md:mx-0 md:rounded-lg md:border md:px-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <nav
            aria-label="Filter products by category"
            className="scroll-hide flex max-w-full gap-1 self-start overflow-x-auto rounded-lg border border-glass-stroke bg-surface-container-low p-1"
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
                  className={`flex items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm transition-colors duration-150 ${
                    active
                      ? 'bg-primary font-medium text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {category.label}
                  <span className={`meta text-xs ${active ? 'opacity-70' : 'text-outline'}`}>{count}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center lg:gap-6">
            <div className="relative flex-1 sm:w-60 sm:flex-none">
              <span className="material-symbols-outlined pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-lg text-outline">
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(event) => updateParams({ q: event.target.value })}
                placeholder="Search products"
                aria-label="Search products"
                className="w-full border-0 border-b border-outline/30 bg-transparent py-2 pl-7 pr-2 text-sm text-on-surface transition-colors duration-150 placeholder:text-outline/70 focus:border-primary focus:outline-none"
              />
            </div>

            <div className="relative shrink-0">
              <label htmlFor="shop-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="shop-sort"
                value={sort}
                onChange={(event) => updateParams({ sort: event.target.value })}
                className="w-full cursor-pointer appearance-none border-0 border-b border-outline/30 bg-transparent py-2 pl-0 pr-7 text-sm text-on-surface-variant transition-colors duration-150 focus:border-primary focus:outline-none sm:w-48"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-lg text-outline">
                expand_more
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Result meta */}
      {status === 'ready' ? (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 text-sm text-outline">
          <span>
            Showing <span className="tabular-nums text-on-surface">{filtered.length}</span> of{' '}
            <span className="tabular-nums">{catalog.length}</span> products
            {query.trim() ? <span className="text-on-surface-variant"> for “{query.trim()}”</span> : null}
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-primary transition-colors duration-150 hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-base">restart_alt</span>
              Clear filters
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Catalog grid */}
      {status === 'loading' ? (
        <div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
          aria-label="Loading products"
          aria-busy="true"
        >
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="card overflow-hidden">
              <div className="aspect-[4/5] bg-surface-container"></div>
              <div className="space-y-3 p-5">
                <div className="h-5 w-2/3 rounded bg-surface-container"></div>
                <div className="h-4 w-full rounded bg-surface-container"></div>
                <div className="h-4 w-4/5 rounded bg-surface-container"></div>
              </div>
            </div>
          ))}
        </div>
      ) : status === 'error' ? (
        <div className="panel mx-auto max-w-xl p-10 text-center md:p-16">
          <span className="material-symbols-outlined mb-4 text-4xl text-outline">cloud_off</span>
          <h2 className="mb-3 font-display text-2xl text-on-surface">Couldn’t load the catalog</h2>
          <p className="mb-8 text-sm leading-relaxed text-on-surface-variant">
            {error || 'The catalog could not be loaded.'}
          </p>
          <button type="button" onClick={reload} className="btn-primary">
            Try again
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="panel mx-auto max-w-xl p-10 text-center md:p-16">
          <span className="material-symbols-outlined mb-4 text-4xl text-outline">search_off</span>
          <h2 className="mb-3 font-display text-2xl text-on-surface">No products match your search</h2>
          <p className="mb-8 text-sm leading-relaxed text-on-surface-variant">
            Try a broader term, or clear the filters to see the full collection.
          </p>
          <button type="button" onClick={clearFilters} className="btn-primary">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((product, index) => (
            <Reveal key={product.id} delay={(index % 3) * 80} className="h-full">
              {product.locked ? <UpcomingCard drop={product} /> : <ProductCard product={product} />}
            </Reveal>
          ))}
        </div>
      )}
    </main>
  );
}
