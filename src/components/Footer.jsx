import { Link } from 'react-router-dom';
import { IS_MOCK_CHECKOUT, STORE } from '../lib/config';
import Logomark from './Logomark';

const collectionLinks = [
  { label: 'All objects', to: '/shop' },
  { label: 'Keyboards', to: '/shop?category=keyboards' },
  { label: 'Macro pads', to: '/shop?category=macro-pads' },
  { label: 'Desk tools', to: '/shop?category=desk' },
];

const studioLinks = [
  { label: 'Craft & making', to: '/craft' },
  { label: 'The studio', to: '/about' },
  { label: "Maker's promise", to: '/support' },
  { label: 'Contact', to: '/contact' },
];

const careLinks = [
  { label: 'Shipping', to: '/support#shipping' },
  { label: 'Returns', to: '/support#returns' },
  { label: 'Warranty & repairs', to: '/support#warranty' },
  { label: 'Questions', to: '/support#faq' },
];

const photoCredits = [
  {
    title: 'Tool hall, Haltern am See',
    author: 'Dietmar Rabich',
    licence: 'CC BY-SA 4.0',
  },
  {
    title: 'Luthier at work',
    author: 'Kritzolina',
    licence: 'CC BY-SA 4.0',
  },
  {
    title: 'Tools on a pegboard',
    author: 'Shixart1985',
    licence: 'CC BY 2.0',
  },
  {
    title: 'Traditional hand plane',
    author: 'Rod Waddington',
    licence: 'CC BY-SA 2.0',
  },
  {
    title: 'Carpenter marking timber',
    author: 'Kambai Akau',
    licence: 'CC BY-SA 4.0',
  },
  {
    title: 'Goldsmith engraving a ring',
    author: 'SerChevalerie',
    licence: 'CC0',
  },
  {
    title: 'Early soldering iron',
    author: 'Doug butler',
    licence: 'CC BY-SA 4.0',
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 bg-ink text-paper">
      <div className="page-shell grid grid-cols-1 gap-12 py-16 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <div className="lg:col-span-5 lg:pr-12">
          <Link to="/" className="inline-flex items-center gap-3 font-display text-3xl font-medium text-paper">
            <Logomark className="h-7 w-7 text-accent-2" />
            Runekrest
          </Link>
          <p className="mt-5 max-w-sm font-display text-xl leading-snug text-paper/85">
            Made with purpose. Built to endure.
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/65">
            An independent design and engineering studio making mechanical keyboards, macro pads and desk tools in
            small runs. Every object is meant to be used, maintained and kept.
          </p>
          <a
            href={`mailto:${STORE.email}`}
            className="mt-6 inline-flex text-sm text-paper underline decoration-accent-2 underline-offset-4 transition-colors duration-150 hover:text-accent-2"
          >
            {STORE.email}
          </a>
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-sans text-xs font-semibold text-paper/60">Collection</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {collectionLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-paper/80 transition-colors duration-150 hover:text-paper">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-sans text-xs font-semibold text-paper/60">Studio</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {studioLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-paper/80 transition-colors duration-150 hover:text-paper">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="font-sans text-xs font-semibold text-paper/60">Care</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {careLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-paper/80 transition-colors duration-150 hover:text-paper">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-paper/60">
            Dispatched within 48 hours. Two-year warranty. Thirty-day returns.
          </p>
        </div>
      </div>

      <div className="page-shell border-t border-paper/15 py-8">
        <details className="group">
          <summary className="cursor-pointer list-none text-xs text-paper/55 transition-colors duration-150 hover:text-paper/80 [&::-webkit-details-marker]:hidden">
            Photography credits
          </summary>
          <ul className="mt-4 grid grid-cols-1 gap-2 text-xs leading-relaxed text-paper/55 sm:grid-cols-2 lg:grid-cols-3">
            {photoCredits.map((credit) => (
              <li key={credit.title}>
                {credit.title}. {credit.author}, {credit.licence}, via Wikimedia Commons.
              </li>
            ))}
          </ul>
        </details>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 text-xs text-paper/55 md:flex-row md:items-center">
          <span>
            © {year} {STORE.name}. Lofoten, Norway.
          </span>
          <span>{IS_MOCK_CHECKOUT ? 'Demo checkout. No real charges.' : 'Secure checkout'}</span>
        </div>
      </div>
    </footer>
  );
}
