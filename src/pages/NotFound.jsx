import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found | Runekrest');

  return (
    <main className="page-shell relative z-10 pb-28 pt-32 md:pt-40">
      <div className="panel mx-auto max-w-2xl p-10 md:p-14">
        <h1 className="font-display text-4xl leading-tight text-ink md:text-5xl">Page not found</h1>
        <p className="lede-small mt-3">404</p>
        <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
          The page you followed doesn’t exist or may have moved. Check the address, or head back to the collection.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/" className="btn-primary">
            Back home
          </Link>
          <Link to="/shop" className="btn-ghost">
            Browse the collection
          </Link>
        </div>
      </div>
    </main>
  );
}
