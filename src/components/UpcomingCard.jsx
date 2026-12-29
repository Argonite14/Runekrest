import { Link } from 'react-router-dom';

/**
 * Locked card for announced-but-unreleased drops (the original site's
 * "Decryption Required" card, kept for the Void Carry Case teaser).
 */
export default function UpcomingCard({ drop, className = '' }) {
  return (
    <article className={`glass-panel group relative overflow-hidden flex flex-col h-full ${className}`}>
      <div className="aspect-[4/5] overflow-hidden p-6 bg-surface-container flex items-center justify-center relative">
        <div className="absolute inset-0 technical-grid opacity-40 pointer-events-none"></div>
        <div className="text-center relative">
          <Link
            to="/contact"
            aria-label={`Register interest for ${drop.title}`}
            className="inline-flex items-center justify-center w-16 h-16 border border-glass-stroke text-outline/60 group-hover:text-primary group-hover:border-primary/60 transition-colors duration-500 mb-5 rounded-full"
          >
            <span className="material-symbols-outlined text-3xl">lock</span>
          </Link>
          <p className="font-label-technical text-outline/50 uppercase tracking-[0.25em] text-[10px]">
            Decryption Required
          </p>
          <p className="font-label-technical text-primary/70 uppercase tracking-[0.2em] text-[9px] mt-2">
            {drop.tagline}
          </p>
        </div>
        <div className="absolute top-4 left-4 bg-obsidian-deep/70 backdrop-blur-md border border-glass-stroke px-3 py-1">
          <span className="font-label-technical text-[9px] text-primary tracking-[0.18em] uppercase">{drop.eyebrow}</span>
        </div>
        <div className="absolute top-4 right-4 bg-obsidian-deep/70 backdrop-blur-md border border-glass-stroke px-3 py-1 rounded-full">
          <span className="font-label-technical text-[9px] text-outline tracking-wider">{drop.badge}</span>
        </div>
      </div>

      <div className="flex flex-col flex-grow p-6 md:p-8 border-t border-glass-stroke/60">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h3 className="font-headline-lg text-xl md:text-2xl leading-tight text-on-surface">{drop.title}</h3>
          <span className="font-label-technical text-outline text-sm md:text-base whitespace-nowrap pt-1">TBA</span>
        </div>
        <p className="text-on-surface-variant font-body-md text-sm leading-relaxed line-clamp-2 mb-5">{drop.description}</p>
        <div className="technical-divider mb-5 mt-auto opacity-70"></div>
        <div className="flex justify-between items-center gap-4">
          <span className="font-label-technical text-[10px] text-outline uppercase tracking-wider truncate">
            {drop.tagline}
          </span>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 font-label-technical text-[10px] uppercase tracking-widest text-primary whitespace-nowrap hover:opacity-80 transition-opacity"
          >
            Notify Me
            <span className="material-symbols-outlined text-base transition-transform duration-300 group-hover:translate-x-1">
              north_east
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
