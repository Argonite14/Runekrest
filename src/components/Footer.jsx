import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { subscribeNewsletter } from '../lib/services/contact';
import { IS_MOCK_CHECKOUT } from '../lib/config';

const shopLinks = [
  { label: 'All artifacts', to: '/shop' },
  { label: 'Technology', to: '/shop?category=technology' },
  { label: 'Apparel', to: '/shop?category=apparel' },
  { label: 'Lifestyle', to: '/shop?category=lifestyle' },
  { label: 'About the studio', to: '/about' },
];

const supportLinks = [
  { label: 'Support', to: '/support' },
  { label: 'Shipping', to: '/support#shipping' },
  { label: 'Returns', to: '/support#returns' },
  { label: 'Warranty', to: '/support#warranty' },
  { label: 'FAQ', to: '/support#faq' },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [errorMessage, setErrorMessage] = useState('');
  const resetTimer = useRef(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || status === 'submitting') return;

    setStatus('submitting');
    setErrorMessage('');
    try {
      await subscribeNewsletter(cleaned);
      setStatus('success');
      resetTimer.current = setTimeout(() => {
        setEmail('');
        setStatus('idle');
      }, 4000);
    } catch (err) {
      setStatus('error');
      setErrorMessage(err?.message || 'Could not subscribe right now. Try again shortly.');
    }
  };

  const isSuccess = status === 'success';

  return (
    <footer className="relative z-10 border-t border-glass-stroke bg-obsidian-deep">
      <div className="page-shell grid grid-cols-1 gap-10 py-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <div className="lg:col-span-5 lg:pr-12">
          <Link to="/" className="font-display text-2xl font-medium text-on-surface">
            Runekrest
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-on-surface-variant">
            A design and engineering studio making technical artifacts for the modern age — instruments, electronics,
            apparel and objects of daily ritual, each built to outlast its season.
          </p>
          <Link
            to="/contact"
            className="mt-6 inline-flex h-8 items-center text-sm text-primary transition-colors duration-150 hover:text-on-surface"
          >
            Contact the studio
          </Link>
        </div>

        <div className="lg:col-span-2">
          <h4 className="text-sm font-medium text-on-surface">Shop</h4>
          <ul className="mt-4 space-y-3 text-sm">
            {shopLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-on-surface-variant transition-colors duration-150 hover:text-on-surface">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h4 className="text-sm font-medium text-on-surface">Support</h4>
          <ul className="mt-4 space-y-3 text-sm">
            {supportLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-on-surface-variant transition-colors duration-150 hover:text-on-surface">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h4 className="text-sm font-medium text-on-surface">Newsletter</h4>
          <p className="mt-4 text-sm leading-relaxed text-on-surface-variant">
            Early access to new drops and notes from the studio.
          </p>
          <form onSubmit={handleSubmit} className="mt-4" noValidate>
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <div className="flex gap-2">
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === 'error') setStatus('idle');
                }}
                disabled={status === 'submitting' || isSuccess}
                aria-invalid={status === 'error' ? 'true' : undefined}
                aria-describedby={status === 'error' ? 'newsletter-error' : undefined}
                className="input min-w-0 flex-1"
                placeholder={isSuccess ? 'Subscribed' : 'Email address'}
                autoComplete="email"
                required
              />
              <button
                type="submit"
                disabled={status === 'submitting' || isSuccess}
                className="btn-primary shrink-0 px-4"
              >
                {status === 'submitting' ? 'Joining' : 'Join'}
              </button>
            </div>
          </form>
          {isSuccess ? (
            <p className="mt-3 text-sm text-primary" role="status">
              You are on the list.
            </p>
          ) : null}
          {status === 'error' ? (
            <p id="newsletter-error" role="alert" className="mt-3 text-sm text-danger">
              {errorMessage}
            </p>
          ) : null}
        </div>
      </div>

      <div className="page-shell flex flex-col items-start justify-between gap-3 border-t border-glass-stroke py-6 text-sm text-outline md:flex-row md:items-center">
        <span>
          © {new Date().getFullYear()} Runekrest. All rights reserved.
        </span>
        <span>{IS_MOCK_CHECKOUT ? 'Demo checkout — no real charges' : 'Secure checkout'}</span>
      </div>
    </footer>
  );
}
