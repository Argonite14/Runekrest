import { Link } from 'react-router-dom';
import { assetUrl, STORE } from '../lib/config';
import useDocumentTitle from '../hooks/useDocumentTitle';

const FACTS = [
  { term: 'Studio', detail: 'Lofoten, Norway' },
  { term: 'Practice', detail: 'Mechanical keyboards, macro pads and desk tools' },
  { term: 'Production', detail: 'Small runs, assembled and inspected in the studio' },
  { term: 'Contact', detail: STORE.email },
];

const PRINCIPLES = [
  {
    name: 'Use comes first',
    body: 'An object earns its place by working well every day. How it looks follows from how it is made and used.',
  },
  {
    name: 'Repair over replacement',
    body: 'We specify standard threads, sockets and switches so a worn part can be swapped instead of the whole object discarded.',
  },
  {
    name: 'Answer for the work',
    body: 'We sell directly, we answer our own messages, and we cover what we make with a clear two-year warranty.',
  },
];

export default function About() {
  useDocumentTitle('Studio | Runekrest');

  return (
    <main className="relative">
      {/* Header */}
      <section className="below-header border-b border-rule">
        <div className="page-shell grid grid-cols-1 gap-8 py-16 lg:grid-cols-12 lg:items-end lg:py-24">
          <div className="lg:col-span-7">
            <h1 className="font-display text-display font-medium leading-[1.02] text-ink">
              An independent studio, not a factory.
            </h1>
          </div>
          <p className="max-w-xl text-lead leading-relaxed text-muted lg:col-span-5">
            Runekrest designs and makes objects for the desk: mechanical keyboards, macro pads and small tools in
            metal, timber and leather. We work in small runs and stand behind every piece.
          </p>
        </div>
      </section>

      {/* Wide photograph */}
      <figure className="page-shell pt-10 lg:pt-14">
        <div className="aspect-[16/9] overflow-hidden border border-rule lg:aspect-[21/9]">
          <img
            className="photo-mono h-full w-full object-cover"
            src={assetUrl('/images/carpenter.jpg')}
            alt="A carpenter marking a dark timber plank with a pencil and square"
            width="1920"
            height="1280"
          />
        </div>
        <figcaption className="mt-3 text-xs leading-relaxed text-muted">
          Marking timber before a cut. Photograph by Kambai Akau, CC BY-SA 4.0.
        </figcaption>
      </figure>

      {/* Story */}
      <section className="page-shell grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-6">
          <h2 className="font-display text-section font-medium leading-[1.06] text-ink">A studio built around making.</h2>
          <p className="mt-6 text-lead leading-relaxed text-ink-2">
            We started Runekrest because the objects we used every day felt disposable: sealed cases, glued
            enclosures, software that would stop working before the hardware wore out.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted">
            So we set out to make the opposite. Our keyboards open with standard screws, use hot-swap switches and
            run open firmware. Our desk tools are cut from solid materials that age honestly. Each run is small
            enough that we can check the parts, assemble the pieces ourselves and know what went into every order.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted">
            We are designers and makers rather than a large manufacturer. That keeps us close to the work, and it
            means when you write to us, you reach the people who built the thing on your desk.
          </p>
        </div>

        <dl className="ledger self-start lg:col-span-5 lg:col-start-8">
          {FACTS.map((fact) => (
            <div key={fact.term} className="ledger__row grid grid-cols-1 gap-1 py-4 sm:grid-cols-12 sm:gap-4">
              <dt className="text-sm font-semibold text-ink sm:col-span-4">{fact.term}</dt>
              <dd className="text-sm leading-relaxed text-muted sm:col-span-8">{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Brand belief */}
      <section className="bg-ink text-paper">
        <div className="page-shell grid grid-cols-1 gap-8 py-20 lg:grid-cols-12 lg:py-28">
          <h2 className="font-display text-section font-medium leading-[1.06] text-paper lg:col-span-7">
            We believe everyday objects deserve to be made properly.
          </h2>
          <div className="flex flex-col justify-end gap-4 lg:col-span-5">
            <p className="text-lg leading-relaxed text-paper/80">
              We value thoughtful engineering, honest materials and craftsmanship that stands the test of time. We
              don’t design products simply to follow trends or fill shelves.
            </p>
            <p className="text-base leading-relaxed text-paper/70">
              We create objects meant to be used, maintained and appreciated for years to come. And we stand behind
              everything we make.
            </p>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="page-shell py-20 lg:py-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-section font-medium leading-[1.06] text-ink">How we work.</h2>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-muted">
              Three habits that shape the collection, from first sketch to the box on its way out.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-8">
            {PRINCIPLES.map((principle, index) => (
              <div key={principle.name} className="border-t border-ink pt-4">
                <span className="font-sans text-xs tabular-nums text-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 font-display text-2xl leading-snug text-ink">{principle.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{principle.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="border-t border-rule bg-paper-2">
        <div className="page-shell flex flex-col justify-between gap-8 py-16 md:flex-row md:items-end lg:py-20">
          <div>
            <h2 className="font-display text-section font-medium leading-[1.06] text-ink">See how the work is made.</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              From the first drawing to the final inspection before dispatch.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/craft" className="btn-primary">
              Craft & making
            </Link>
            <Link to="/shop" className="btn-ghost">
              View the collection
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
