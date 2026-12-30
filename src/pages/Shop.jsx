import { useMemo } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { UPCOMING_DROPS } from '../data/products';
import ProductCard from '../components/ProductCard';
import UpcomingCard from '../components/UpcomingCard';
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
  useDocumentTitle('Collection | Runekrest');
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
      <section className="mb-10 grid grid-cols-1 gap-6 border-b border-ink pb-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h1 className="font-display text-display font-medium leading-[1.02] text-ink">
            {activeCategoryData ? activeCategoryData.label : 'The collection.'}
          </h1>
        </div>
        <p className="max-w-xl text-base leading-relaxed text-muted lg:col-span-5">
          {activeCategoryData
            ? activeCategoryData.description
            : 'Mechanical keyboards, macro pads and desk tools made in small runs. Honest materials, repairable construction, and nothing added without reason.'}
        </p>
      </section>

      {/* Toolbar: categories, search, sort */}
      <div className="mb-8 border-y border-rule py-4">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <nav
            aria-label="Filter products by category"
            className="scroll-hide flex max-w-full gap-6 self-start overflow-x-auto"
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
                  className={`inline-flex shrink-0 items-center gap-2 border-b-2 pb-1 text-sm transition-colors duration-150 ${
                    active
                      ? 'border-accent font-semibold text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {category.label}
                  <span className="meta text-xs text-muted">{count}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center lg:gap-6">
            <div className="flex-1 sm:w-56 sm:flex-none">
              <label htmlFor="shop-search" className="sr-only">
                Search products
              </label>
              <input
                id="shop-search"
                type="search"
                value={query}
                onChange={(event) => updateParams({ q: event.target.value })}
                placeholder="Search products"
                className="w-full border-0 border-b border-rule bg-transparent py-2 text-sm text-ink transition-colors duration-150 placeholder:text-muted focus:border-ink focus:outline-none"
              />
            </div>

            <div className="shrink-0">
              <label htmlFor="shop-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="shop-sort"
                value={sort}
                onChange={(event) => updateParams({ sort: event.target.value })}
                className="w-full cursor-pointer appearance-none border-0 border-b border-rule bg-transparent py-2 pr-6 text-sm text-ink transition-colors duration-150 focus:border-ink focus:outline-none sm:w-48"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Result meta */}
      {status === 'ready' ? (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
          <span>
            Showing <span className="tabular-nums text-ink">{filtered.length}</span> of{' '}
            <span className="tabular-nums">{catalog.length}</span> objects
            {query.trim() ? <span> for “{query.trim()}”</span> : null}
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm text-ink underline decoration-accent underline-offset-4 transition-colors duration-150 hover:text-accent"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Catalog grid */}
      {status === 'loading' ? (
        <div
          className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3"
          aria-label="Loading products"
          aria-busy="true"
        >
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="border-t border-rule pt-4">
              <div className="aspect-[4/3] border border-rule bg-paper-2"></div>
              <div className="mt-5 h-6 w-2/3 bg-paper-2"></div>
              <div className="mt-3 h-4 w-full bg-paper-2"></div>
              <div className="mt-2 h-4 w-4/5 bg-paper-2"></div>
            </div>
          ))}
        </div>
      ) : status === 'error' ? (
        <div className="panel mx-auto max-w-xl p-10 text-center md:p-16">
          <h2 className="font-display text-3xl text-ink">The collection could not be loaded</h2>
          <p className="mx-auto mb-8 mt-3 max-w-md text-sm leading-relaxed text-muted">
            {error || 'Please try again in a moment.'}
          </p>
          <button type="button" onClick={reload} className="btn-primary">
            Try again
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="panel mx-auto max-w-xl p-10 text-center md:p-16">
          <h2 className="font-display text-3xl text-ink">Nothing matches that search</h2>
          <p className="mx-auto mb-8 mt-3 max-w-md text-sm leading-relaxed text-muted">
            Try a broader term, or clear the filters to see the full collection.
          </p>
          <button type="button" onClick={clearFilters} className="btn-primary">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((product, index) =>
            product.locked ? (
              <UpcomingCard key={product.id} drop={product} index={index} />
            ) : (
              <ProductCard key={product.id} product={product} index={index} />
            ),
          )}
        </div>
      )}
    </main>
  );
}
