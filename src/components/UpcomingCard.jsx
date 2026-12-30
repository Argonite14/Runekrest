import { Link } from 'react-router-dom';

/**
 * Card for announced-but-unreleased drops (the Void Carry Case teaser).
 */
export default function UpcomingCard({ drop, className = '' }) {
  return (
    <article className={`card group relative flex h-full flex-col overflow-hidden ${className}`}>
      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden border-b border-glass-stroke bg-surface-container">
        <div className="text-center">
          <span className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-glass-stroke text-outline">
            <span className="material-symbols-outlined text-xl">lock</span>
          </span>
          <p className="text-sm text-on-surface-variant">Coming soon</p>
          <p className="mt-1 text-xs text-outline">{drop.tagline}</p>
        </div>
        <span className="absolute left-4 top-4 rounded-md border border-glass-stroke bg-obsidian-deep/80 px-2.5 py-1 text-xs text-on-surface-variant">
          {drop.eyebrow}
        </span>
        <span className="absolute right-4 top-4 rounded-md border border-glass-stroke bg-obsidian-deep/80 px-2.5 py-1 text-xs text-outline">
          {drop.badge}
        </span>
      </div>

      <div className="flex flex-grow flex-col p-5">
        <div className="mb-2 flex items-start justify-between gap-4">
          <h3 className="font-display text-xl leading-snug text-on-surface">{drop.title}</h3>
          <span className="meta whitespace-nowrap pt-1 text-outline">TBA</span>
        </div>
        <p className="mb-5 line-clamp-2 text-sm leading-relaxed text-on-surface-variant">{drop.description}</p>
        <div className="mt-auto flex items-center justify-between gap-4 border-t border-glass-stroke pt-4">
          <span className="truncate text-xs text-outline">{drop.tagline}</span>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm text-primary transition-colors duration-150 hover:text-on-surface"
          >
            Notify me
            <span className="material-symbols-outlined text-base">north_east</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
