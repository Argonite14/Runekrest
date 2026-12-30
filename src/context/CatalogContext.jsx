import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { catalogSource, listCategories, listProducts } from '../lib/services/catalog';
import { PRODUCTS } from '../data/products';

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const isLocal = catalogSource === 'local';
  const [products, setProducts] = useState(() => (isLocal ? PRODUCTS : []));
  const [status, setStatus] = useState(isLocal ? 'ready' : 'loading');
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const categories = useMemo(() => listCategories(), []);

  useEffect(() => {
    if (isLocal) return undefined;

    const controller = new AbortController();
    let active = true;

    listProducts({ signal: controller.signal })
      .then((data) => {
        if (!active) return;
        setProducts(data);
        setStatus('ready');
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setError(err?.message || 'Unable to load the collection.');
        setStatus('error');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isLocal, reloadKey]);

  const reload = useCallback(() => {
    setError(null);
    setStatus('loading');
    setReloadKey((key) => key + 1);
  }, []);
  const getProductBySlug = useCallback((slug) => products.find((product) => product.slug === slug) || null, [products]);
  const getProductById = useCallback((id) => products.find((product) => product.id === id) || null, [products]);
  const getCategory = useCallback((id) => categories.find((category) => category.id === id) || null, [categories]);

  const value = useMemo(
    () => ({
      products,
      categories,
      status,
      error,
      reload,
      source: catalogSource,
      getProductBySlug,
      getProductById,
      getCategory,
    }),
    [products, categories, status, error, reload, getProductBySlug, getProductById, getCategory],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog must be used within a CatalogProvider.');
  return context;
}
