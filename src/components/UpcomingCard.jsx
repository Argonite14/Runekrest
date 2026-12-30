import { Link } from 'react-router-dom';

/**
 * Plate for announced-but-unreleased objects (the Field Case teaser).
 */
export default function UpcomingCard({ drop, index = null, className = '' }) {
  return (
    <article className={`group relative flex h-full flex-col border-t border-ink pt-4 ${className}`}>
      <div className="plate plate__ticks relative mb-5 aspect-[4/3] overflow-hidden">
        <span className="plate__label text-sm">Announced · {drop.tagline}</span>
        <span className="plate__label">Photograph to be announced</span>
        <span className="absolute left-3 top-3 bg-paper px-2 py-1 text-xs text-muted">{drop.eyebrow}</span>
      </div>

      <div className="mb-2 flex items-start justify-between gap-4">
        <h3 className="font-display text-2xl leading-tight text-ink">{drop.title}</h3>
        <span className="meta whitespace-nowrap pt-1.5 text-muted">TBA</span>
      </div>

      <p className="mb-5 text-sm leading-relaxed text-muted">{drop.description}</p>

      <div className="mt-auto flex items-center justify-between gap-4 border-t border-rule pt-3 text-xs text-muted">
        <span>{drop.badge}</span>
        <Link
          to="/contact"
          className="font-medium text-ink underline decoration-accent underline-offset-4 transition-colors duration-150 hover:text-accent"
        >
          Ask about availability
        </Link>
        {index !== null ? <span className="meta sr-only">{String(index + 1).padStart(2, '0')}</span> : null}
      </div>
    </article>
  );
}
