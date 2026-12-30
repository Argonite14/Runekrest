import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { subscribeNewsletter } from '../lib/services/contact';
import { IS_MOCK_CHECKOUT } from '../lib/config';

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
      setErrorMessage(err?.message || 'Registry unreachable. Try again shortly.');
    }
  };

  const isSuccess = status === 'success';

  return (
    <footer className="bg-obsidian-deep border-t border-glass-stroke relative before:content-[''] before:absolute before:top-0 before:left-0 before:w-4 before:h-1 before:bg-primary py-24 z-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-gutter px-6 md:px-margin-desktop max-w-container-max mx-auto">
        {/* Col 1: Brand Info */}
        <div className="mb-12 md:mb-0 lg:col-span-2 lg:pr-10">
          <div className="font-headline-lg text-headline-lg text-primary mb-8 select-none">Runekrest</div>
          <p className="font-label-technical text-on-surface-variant text-xs leading-loose max-w-sm">
            A design and engineering studio crafting technical artifacts for the modern age. From instruments and
            electronics to apparel and objects of daily ritual — every piece is a testament to the enduring power of
            ancient soul and modern precision.
          </p>
          <div className="flex gap-4 mt-8">
            <Link
              to="/support"
              aria-label="Read the field manual"
              className="w-10 h-10 border border-glass-stroke flex items-center justify-center text-primary hover:bg-primary hover:text-obsidian-deep transition-all duration-300"
            >
              <span className="material-symbols-outlined text-lg select-none">menu_book</span>
            </Link>
            <Link
              to="/contact"
              aria-label="Contact the studio"
              className="w-10 h-10 border border-glass-stroke flex items-center justify-center text-primary hover:bg-primary hover:text-obsidian-deep transition-all duration-300"
            >
              <span className="material-symbols-outlined text-lg select-none">alternate_email</span>
            </Link>
          </div>
        </div>

        {/* Col 2: Ecosystem */}
        <div className="mb-8 md:mb-0">
          <h4 className="font-label-technical text-primary uppercase tracking-[0.3em] mb-8 select-none">Ecosystem</h4>
          <ul className="space-y-4 font-label-technical text-on-surface-variant text-xs">
            <li>
              <Link to="/shop" className="hover:text-primary transition-all underline decoration-primary/30">
                Shop All Artifacts
              </Link>
            </li>
            <li>
              <Link to="/shop?category=technology" className="hover:text-primary transition-all underline decoration-primary/30">
                Technology
              </Link>
            </li>
            <li>
              <Link to="/shop?category=apparel" className="hover:text-primary transition-all underline decoration-primary/30">
                Apparel
              </Link>
            </li>
            <li>
              <Link to="/shop?category=lifestyle" className="hover:text-primary transition-all underline decoration-primary/30">
                Lifestyle
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-primary transition-all underline decoration-primary/30">
                The Lore
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Client Care */}
        <div className="mb-8 md:mb-0">
          <h4 className="font-label-technical text-primary uppercase tracking-[0.3em] mb-8 select-none">Client Care</h4>
          <ul className="space-y-4 font-label-technical text-on-surface-variant text-xs">
            <li>
              <Link to="/support" className="hover:text-primary transition-all underline decoration-primary/30">
                Field Manual
              </Link>
            </li>
            <li>
              <Link to="/support#shipping" className="hover:text-primary transition-all underline decoration-primary/30">
                Dispatch &amp; Delivery
              </Link>
            </li>
            <li>
              <Link to="/support#returns" className="hover:text-primary transition-all underline decoration-primary/30">
                Returns Protocol
              </Link>
            </li>
            <li>
              <Link to="/support#warranty" className="hover:text-primary transition-all underline decoration-primary/30">
                Forge Warranty
              </Link>
            </li>
            <li>
              <Link to="/support#faq" className="hover:text-primary transition-all underline decoration-primary/30">
                FAQ
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 4: Registry */}
        <div>
          <h4 className="font-label-technical text-primary uppercase tracking-[0.3em] mb-8 select-none">Registry</h4>
          <p className="font-label-technical text-[10px] text-outline mb-6 leading-relaxed">
            Join the internal network to receive early access to technical drops and journal entries.
          </p>
          <form onSubmit={handleSubmit} className="relative" noValidate>
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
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
              className="w-full bg-surface-container-low border-0 border-b border-burnished-gold py-3 px-0 font-label-technical text-[10px] text-primary focus:outline-none focus:border-primary placeholder:text-outline/40 uppercase disabled:opacity-50"
              placeholder={
                isSuccess ? 'REGISTRY_CONNECTED' : status === 'submitting' ? 'TRANSMITTING...' : 'ENCRYPTED@MAIL.COM'
              }
              required
            />
            {status !== 'submitting' && !isSuccess ? (
              <button
                type="submit"
                className="absolute right-0 top-1/2 -translate-y-1/2 text-primary hover:opacity-80 transition-opacity"
                aria-label="Join the registry"
              >
                <span className="material-symbols-outlined select-none">chevron_right</span>
              </button>
            ) : null}
            {status === 'submitting' ? (
              <span className="material-symbols-outlined absolute right-0 top-1/2 -translate-y-1/2 text-primary animate-spin select-none">
                progress_activity
              </span>
            ) : null}
            {isSuccess ? (
              <span className="material-symbols-outlined absolute right-0 top-1/2 -translate-y-1/2 text-primary animate-pulse select-none">
                done
              </span>
            ) : null}
          </form>
          {isSuccess ? (
            <p className="mt-3 font-label-technical text-[10px] text-primary/80 tracking-wide">
              Signal received. You are on the registry.
            </p>
          ) : null}
          {status === 'error' ? (
            <p id="newsletter-error" role="alert" className="mt-3 font-label-technical text-[10px] text-danger tracking-wide">
              {errorMessage}
            </p>
          ) : null}
        </div>
      </div>

      {/* Footer Meta Details */}
      <div className="mt-24 px-6 md:px-margin-desktop max-w-container-max mx-auto pt-8 border-t border-outline/10 flex flex-col md:flex-row justify-between items-center gap-4">
        <span className="font-label-technical text-[10px] text-outline tracking-widest uppercase select-none text-center md:text-left">
          © {new Date().getFullYear()} RUNEKREST ENGINEERING. ALL RIGHTS RESERVED.
        </span>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-label-technical text-[8px] text-outline/50 tracking-[0.3em] uppercase select-none">
          <span>System: 1.1.0v</span>
          <span>Uptime: 99.9%</span>
          <span>Vault: {IS_MOCK_CHECKOUT ? 'Simulated' : 'Secure'}</span>
        </div>
      </div>
    </footer>
  );
}
