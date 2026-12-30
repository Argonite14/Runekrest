import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { PRODUCTS } from '../data/products';
import { assetUrl } from '../lib/config';
import { formatMoney } from '../lib/format';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ProductImagePlaceholder from '../components/ProductImagePlaceholder';

const VALUES = [
  {
    name: 'Purposeful engineering',
    body: 'Every part earns its place. Nothing is added to follow a trend or fill a specification sheet.',
  },
  {
    name: 'Craftsmanship',
    body: 'Machined, finished and assembled in small runs, with the marks of careful hands left in.',
  },
  {
    name: 'Longevity',
    body: 'Honest materials and repairable construction, chosen to age rather than expire.',
  },
  {
    name: 'Repairability',
    body: 'Standard screws, hot-swap sockets and open firmware. The object opens, and parts can be replaced.',
  },
  {
    name: 'Accountability',
    body: 'We stand behind what we make, with a two-year warranty and a person who answers.',
  },
];

const PROMISES = [
  { term: 'Two-year warranty', detail: 'Materials and workmanship, handled directly by the studio.' },
  { term: 'Thirty-day returns', detail: 'Unused and in original condition, with a straightforward process.' },
  { term: '48-hour dispatch', detail: 'Each order is inspected, packed and handed to the courier.' },
  { term: 'Repairs and parts', detail: 'Out-of-warranty service and replacement parts at cost.' },
];

const DETAILS = [
  {
    term: 'Honest materials',
    body: '6063 aluminium, brass, steel, hardwood and vegetable-tanned leather. All chosen to wear well.',
  },
  {
    term: 'Serviceable by design',
    body: 'Standard screws, hot-swap switches and documented firmware keep every part replaceable.',
  },
  {
    term: 'Checked before dispatch',
    body: 'Every order is assembled, flashed, typed on and inspected by hand before it is boxed.',
  },
];

export default function Home() {
  useDocumentTitle('Runekrest | Made with purpose. Built to endure.');
  const { products } = useCatalog();

  const collection = products.length > 0 ? products : PRODUCTS;
  const heroProduct = useMemo(
    () => collection.find((product) => product.slug === 'kiruna-65') || collection[0],
    [collection],
  );

  return (
    <main className="relative">
      {/* Hero: split editorial spread */}
      <section className="below-header border-b border-rule">
        <div className="page-shell grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-0">
          <div className="flex flex-col justify-center py-12 lg:col-span-6 lg:py-16 lg:pr-12">
            <h1 className="font-display text-display font-medium leading-[1.02] text-ink">
              Made with purpose.
              <br />
              Built to endure.
            </h1>
            <p className="mt-6 max-w-xl text-lead leading-relaxed text-ink-2">
              Runekrest is an independent studio making mechanical keyboards, macro pads and desk tools in small
              runs: honest objects meant to be used, maintained and kept for years.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary">
                Shop the collection
              </Link>
              <Link to="/craft" className="btn-ghost">
                How things are made
              </Link>
            </div>
            <dl className="mt-12 grid grid-cols-1 gap-4 border-t border-ink pt-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-semibold text-ink">Small runs</dt>
                <dd className="mt-1 text-muted">Made in Norway</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Two-year warranty</dt>
                <dd className="mt-1 text-muted">Repairs handled directly</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">30-day returns</dt>
                <dd className="mt-1 text-muted">No questions asked</dd>
              </div>
            </dl>
          </div>

          <figure className="flex flex-col lg:col-span-6 lg:border-l lg:border-rule lg:pl-10">
            <div className="hero-spread relative min-h-[320px] flex-1 overflow-hidden border border-rule lg:min-h-[520px]">
              <img
                className="h-full w-full object-cover"
                src={assetUrl('/images/citadel.png')}
                alt="Moonlit citadel over a misty valley under a full moon with ancient sentinel silhouette"
                width="1672"
                height="941"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-deep/80 via-transparent to-transparent"></div>
            </div>
            <figcaption className="mt-3 text-xs leading-relaxed text-muted">
               The Citadel at Moonrise. Studio concept painting, 2026.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Belief statement */}
      <section className="bg-ink text-paper">
        <div className="page-shell grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28">
          <h2 className="font-display text-section font-medium leading-[1.06] text-paper lg:col-span-7">
            We believe everyday objects deserve to be made properly.
          </h2>
          <div className="flex flex-col justify-end gap-4 lg:col-span-5">
            <p className="text-lg leading-relaxed text-paper/80">
              Thoughtful engineering, honest materials and craftsmanship that stands the test of time. We don’t design
              to follow trends or fill shelves.
            </p>
            <p className="text-base leading-relaxed text-paper/70">
              We create objects meant to be used, maintained and appreciated for years to come, and we stand behind
              everything we make.
            </p>
          </div>
        </div>
      </section>

      {/* Five values ledger */}
      <section className="page-shell grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-4">
          <h2 className="font-display text-section font-medium leading-[1.06] text-ink">What we hold to.</h2>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-muted">
            Five commitments shape every decision, from a switch socket to a screw thread.
          </p>
        </div>
        <ol className="ledger lg:col-span-8">
          {VALUES.map((value, index) => (
            <li
              key={value.name}
              className="ledger__row grid grid-cols-1 gap-x-6 gap-y-2 py-5 md:grid-cols-12 md:items-baseline"
            >
              <span className="font-sans text-xs tabular-nums text-muted md:col-span-1">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="font-display text-2xl leading-snug text-ink md:col-span-4">{value.name}</h3>
              <p className="text-sm leading-relaxed text-muted md:col-span-7">{value.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Collection ledger */}
      <section className="border-y border-rule bg-paper-2">
        <div className="page-shell py-20 lg:py-28">
          <div className="flex flex-col justify-between gap-6 border-b border-ink pb-6 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-section font-medium leading-[1.06] text-ink">The collection.</h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
                Six objects for the desk, each made in small runs and built to stay serviceable.
              </p>
            </div>
            <Link to="/shop" className="btn-ghost self-start md:self-auto">
              View all objects
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {heroProduct ? (
              <article className="lg:col-span-7">
                <Link to={`/product/${heroProduct.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden border border-rule">
                    <ProductImagePlaceholder />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-3xl leading-tight text-ink transition-colors duration-150 group-hover:text-accent">
                      {heroProduct.title}
                    </h3>
                    <span className="meta whitespace-nowrap text-ink">{formatMoney(heroProduct.price)}</span>
                  </div>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{heroProduct.description}</p>
                </Link>
              </article>
            ) : null}

            <div className="lg:col-span-5">
              <ol className="ledger">
                {collection.map((item, index) => (
                  <li key={item.id} className="ledger__row">
                    <Link
                      to={`/product/${item.slug}`}
                      className="group grid grid-cols-12 items-baseline gap-3 py-4"
                    >
                      <span className="meta col-span-2 text-muted">{String(index + 1).padStart(2, '0')}</span>
                      <span className="col-span-7 font-display text-xl leading-snug text-ink transition-colors duration-150 group-hover:text-accent">
                        {item.title}
                      </span>
                      <span className="meta col-span-3 text-right text-ink">{formatMoney(item.price)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Also announced: the Field Case, expected in spring 2027.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Craft */}
      <section className="page-shell grid grid-cols-1 items-center gap-10 py-20 lg:grid-cols-12 lg:py-28">
        <figure className="lg:col-span-5">
          <div className="aspect-[4/5] overflow-hidden border border-rule">
            <img
              className="photo-mono h-full w-full object-cover"
              src={assetUrl('/images/luthier.jpg')}
              alt="A luthier’s hands carving a violin top on a wooden jig"
              loading="lazy"
              width="1920"
              height="1280"
            />
          </div>
          <figcaption className="mt-3 text-xs leading-relaxed text-muted">
            A luthier carving a violin top. Photograph by Kritzolina, CC BY-SA 4.0.
          </figcaption>
        </figure>

        <div className="lg:col-span-6 lg:col-start-7">
          <h2 className="font-display text-section font-medium leading-[1.06] text-ink">
            Made by hand, checked by hand.
          </h2>
          <p className="mt-6 text-lead leading-relaxed text-ink-2">
            Cases are machined from solid aluminium, finished in small batches and assembled one at a time. The care
            given to a wooden plane or a violin top goes into every keyboard we send out.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted">
            We choose processes that can be inspected: real metal, real fasteners, real switches. Nothing is sealed
            shut or hidden behind a glossy shell.
          </p>
          <div className="mt-8">
            <Link to="/craft" className="btn-quiet">
              Read how things are made
            </Link>
          </div>
        </div>
      </section>

      {/* Engineering detail */}
      <section className="border-y border-rule bg-paper-2">
        <div className="page-shell grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-5">
            <h2 className="font-display text-section font-medium leading-[1.06] text-ink">Nothing unnecessary.</h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
              Precision in every detail means knowing which details matter. No lighting, no foam, no sealed cases
              that cannot be opened.
            </p>
          </div>
          <dl className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-7">
            {DETAILS.map((detail) => (
              <div key={detail.term} className="border-t border-ink pt-4">
                <dt className="font-display text-2xl leading-snug text-ink">{detail.term}</dt>
                <dd className="mt-3 text-sm leading-relaxed text-muted">{detail.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Maker's promise */}
      <section className="bg-ink text-paper">
        <div className="page-shell grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-6">
            <h2 className="font-display text-section font-medium leading-[1.06] text-paper">
              The maker stands behind the work.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper/75">
              A product worth keeping needs someone answerable for it. If something isn’t right, we repair, replace or
              refund it. We stay available long after the sale.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/support"
                className="btn-ghost border-paper text-paper hover:bg-paper hover:text-ink"
              >
                Read the maker’s promise
              </Link>
              <Link to="/contact" className="btn-primary">
                Ask the studio
              </Link>
            </div>
          </div>

          <dl className="divide-y divide-paper/15 border-y border-paper/15 lg:col-span-5 lg:col-start-8">
            {PROMISES.map((promise) => (
              <div key={promise.term} className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-12 sm:gap-4">
                <dt className="font-display text-xl text-paper sm:col-span-5">{promise.term}</dt>
                <dd className="text-sm leading-relaxed text-paper/65 sm:col-span-7">{promise.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Closing */}
      <section className="page-shell py-20 lg:py-24">
        <div className="flex flex-col justify-between gap-8 border-t border-ink pt-10 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-section font-medium leading-[1.06] text-ink">A product worth keeping.</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              Start with the object you will use every day.
            </p>
          </div>
          <Link to="/shop" className="btn-primary self-start md:self-auto">
            Shop the collection
          </Link>
        </div>
      </section>
    </main>
  );
}
