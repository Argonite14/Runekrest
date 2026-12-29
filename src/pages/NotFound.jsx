import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Lost Beyond the Grid | Runekrest');

  return (
    <div className="relative">
      <div className="absolute inset-0 noise-bg pointer-events-none"></div>
      <main className="relative z-10 pt-32 md:pt-40 pb-28 px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <div className="glass-panel corner-brackets max-w-2xl mx-auto p-10 md:p-14 text-center animate-fade-up">
          <div className="relative w-20 h-20 mx-auto mb-7">
            <div className="absolute inset-0 rounded-full border border-primary/20 animate-rune-spin border-dashed"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="material-symbols-outlined text-4xl text-primary/80">explore_off</span>
            </div>
          </div>
          <p className="font-label-technical text-[10px] text-primary uppercase tracking-[0.3em] mb-3">
            ERROR_404 // COORDINATES_UNKNOWN
          </p>
          <h1 className="font-headline-lg text-3xl md:text-5xl text-on-surface mb-4">Lost beyond the grid</h1>
          <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed max-w-md mx-auto mb-9">
            The rune you followed does not match any route in the archive. The path may have been retired, or the
            coordinates were transcribed incorrectly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/" className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest">
              Return Home
            </Link>
            <Link to="/shop" className="btn-ghost px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest">
              Enter the Archives
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
