import { Link } from 'react-router-dom';
import { formatMoney } from '../lib/format';
import ProductImagePlaceholder from './ProductImagePlaceholder';

/**
 * Catalog product card. The whole card is clickable through a stretched link
 * on the title, so no interactive elements are nested.
 */
export default function ProductCard({ product, className = '' }) {
  const soldOut = product.stock <= 0;

  return (
    <article className={`card group relative flex h-full flex-col overflow-hidden ${className}`}>
      <div className="relative aspect-[4/5] overflow-hidden border-b border-glass-stroke bg-obsidian-deep">
        <ProductImagePlaceholder />

        <span className="absolute left-4 top-4 rounded-md border border-glass-stroke bg-obsidian-deep/80 px-2.5 py-1 text-xs text-on-surface-variant">
          {product.eyebrow}
        </span>
        <span className="absolute right-4 top-4 rounded-md border border-glass-stroke bg-obsidian-deep/80 px-2.5 py-1 text-xs text-outline">
          {product.badge}
        </span>

        {soldOut ? (
          <span className="absolute bottom-4 left-4 rounded-md border border-glass-stroke bg-obsidian-deep/85 px-2.5 py-1 text-xs text-danger">
            Sold out
          </span>
        ) : null}
      </div>

      <div className="flex flex-grow flex-col p-5">
        <div className="mb-2 flex items-start justify-between gap-4">
          <h3 className="font-display text-xl leading-snug text-on-surface">
            <Link
              to={`/product/${product.slug}`}
              className="transition-colors duration-150 after:absolute after:inset-0 after:z-[1] group-hover:text-primary"
            >
              {product.title}
            </Link>
          </h3>
          <span className="meta whitespace-nowrap pt-1 text-primary">{formatMoney(product.price)}</span>
        </div>

        <p className="mb-5 line-clamp-2 text-sm leading-relaxed text-on-surface-variant">{product.description}</p>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-glass-stroke pt-4">
          <span className="truncate text-xs text-outline">{product.tagline}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-sm text-on-surface-variant transition-colors duration-150 group-hover:text-primary">
            View
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </span>
        </div>
      </div>
    </article>
  );
}
