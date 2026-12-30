import { Link } from 'react-router-dom';
import { assetUrl } from '../lib/config';
import { formatMoney } from '../lib/format';

/**
 * Catalog product card. The whole card is clickable through a stretched link
 * on the title, so no interactive elements are nested.
 */
export default function ProductCard({ product, className = '' }) {
  const image = product.images?.[0] || '';
  const soldOut = product.stock <= 0;

  return (
    <article className={`glass-card group relative flex flex-col overflow-hidden h-full ${className}`}>
      <div className="relative aspect-[4/5] overflow-hidden bg-obsidian-deep">
        {image ? (
          <img
            src={assetUrl(image)}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover grayscale opacity-85 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="material-symbols-outlined text-5xl text-outline/30">hide_image</span>
          </div>
        )}

        <div className="absolute top-4 left-4 bg-obsidian-deep/70 backdrop-blur-md border border-glass-stroke px-3 py-1">
          <span className="font-label-technical text-[9px] text-primary tracking-[0.18em] uppercase">{product.eyebrow}</span>
        </div>
        <div className="absolute top-4 right-4 bg-primary/10 backdrop-blur-md border border-primary/20 px-3 py-1 rounded-full">
          <span className="font-label-technical text-[9px] text-primary tracking-wider">{product.badge}</span>
        </div>

        {soldOut ? (
          <div className="absolute bottom-4 left-4 bg-obsidian-deep/85 backdrop-blur-md border border-danger/40 px-3 py-1">
            <span className="font-label-technical text-[9px] text-danger tracking-widest uppercase">Sold Out // Vault Empty</span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col flex-grow p-6 border-t border-glass-stroke/60">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h3 className="font-headline-lg text-xl md:text-2xl leading-tight text-on-surface">
            <Link
              to={`/product/${product.slug}`}
              className="after:absolute after:inset-0 after:z-[1] hover:text-primary transition-colors duration-300"
            >
              {product.title}
            </Link>
          </h3>
          <span className="font-label-technical text-primary text-sm md:text-base whitespace-nowrap pt-1">
            {formatMoney(product.price)}
          </span>
        </div>

        <p className="text-on-surface-variant font-body-md text-sm leading-relaxed line-clamp-2 mb-5">
          {product.description}
        </p>

        <div className="technical-divider mb-5 mt-auto opacity-70"></div>

        <div className="flex justify-between items-center gap-4">
          <span className="font-label-technical text-[10px] text-outline uppercase tracking-wider truncate">
            {product.tagline}
          </span>
          <span className="inline-flex items-center gap-2 font-label-technical text-[10px] uppercase tracking-widest text-primary whitespace-nowrap">
            Acquire
            <span className="material-symbols-outlined text-base transition-transform duration-300 group-hover:translate-x-1">
              arrow_forward
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}
