import { Link } from 'react-router-dom';
import { formatMoney } from '../lib/format';
import ProductImagePlaceholder from './ProductImagePlaceholder';

/**
 * Catalog plate. The whole card is clickable through a stretched link on the
 * title, so no interactive elements are nested.
 */
export default function ProductCard({ product, index = null, className = '' }) {
  const soldOut = product.stock <= 0;

  return (
    <article className={`group relative flex h-full flex-col border-t border-ink pt-4 ${className}`}>
      <div className="relative mb-5 aspect-[4/3] overflow-hidden border border-rule">
        <ProductImagePlaceholder />
        <span className="absolute left-3 top-3 bg-paper px-2 py-1 text-xs text-muted">
          {product.eyebrow}
        </span>
        {soldOut ? (
          <span className="absolute bottom-3 left-3 bg-paper px-2 py-1 text-xs text-danger">Sold out</span>
        ) : null}
      </div>

      <div className="mb-2 flex items-start justify-between gap-4">
        <h3 className="font-display text-2xl leading-tight text-ink">
          <Link
            to={`/product/${product.slug}`}
            className="transition-colors duration-150 after:absolute after:inset-0 after:z-[1] group-hover:text-accent"
          >
            {product.title}
          </Link>
        </h3>
        <span className="meta whitespace-nowrap pt-1.5 text-ink">{formatMoney(product.price)}</span>
      </div>

      <p className="mb-5 text-sm leading-relaxed text-muted">{product.description}</p>

      <div className="mt-auto flex items-center justify-between gap-4 border-t border-rule pt-3 text-xs text-muted">
        <span className="truncate">{product.tagline}</span>
        {index !== null ? <span className="meta">{String(index + 1).padStart(2, '0')}</span> : null}
      </div>
    </article>
  );
}
