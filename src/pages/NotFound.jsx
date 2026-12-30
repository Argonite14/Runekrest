import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found | Runekrest');

  return (
    <main className="page-shell relative z-10 pb-28 pt-32 md:pt-40">
      <div className="panel mx-auto max-w-2xl p-10 text-center md:p-14">
        <span className="material-symbols-outlined mb-5 text-4xl text-outline">explore_off</span>
        <p className="eyebrow">404</p>
        <h1 className="mb-4 mt-3 font-display text-3xl text-on-surface md:text-5xl">Page not found</h1>
        <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-on-surface-variant md:text-base">
          The page you followed doesn’t exist or may have moved. Check the address, or head back to the shop.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="btn-primary">
            Back home
          </Link>
          <Link to="/shop" className="btn-ghost">
            Browse the shop
          </Link>
        </div>
      </div>
    </main>
  );
}
