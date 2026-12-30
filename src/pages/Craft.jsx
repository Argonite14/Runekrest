import { Link } from 'react-router-dom';
import { assetUrl } from '../lib/config';
import useDocumentTitle from '../hooks/useDocumentTitle';

const STEPS = [
  {
    name: 'Draw and prototype',
    body: 'We start with a full-size drawing and a rough working model. Proportions are settled by hand before any metal is cut, and a design only goes forward when every part has a reason to exist.',
  },
  {
    name: 'Machine the parts',
    body: 'Cases, plates and weights are cut from solid aluminium, steel and brass on a CNC mill. Runs are small enough that each batch is checked as it comes off the machine.',
  },
  {
    name: 'Finish by hand',
    body: 'Edges are broken by hand, surfaces are bead-blasted or brushed, and timber and leather are oiled, burnished and left to settle. Finishing is done in the studio, not outsourced.',
  },
  {
    name: 'Assemble and test',
    body: 'Every object is assembled one at a time, flashed with open firmware, typed on, inspected and packed. If it would not earn a place on our own bench, it does not leave.',
  },
];

const MATERIALS = [
  { term: '6063 aluminium', body: 'Machined cases and weights. Light enough to move, dense enough to stay put.' },
  { term: 'Solid brass', body: 'Internal weights, encoder knobs and the Rule No. 1. Unlacquered, so it ages with touch.' },
  { term: 'Hardwood', body: 'Walnut and ash for wrist rests, cut from kiln-dried stock and finished with hardwax oil.' },
  { term: 'Vegetable-tanned leather', body: 'Wet-moulded and saddle-stitched for the Tray No. 1. No plastic coating, no shortcuts.' },
];

export default function Craft() {
  useDocumentTitle('Craft & making | Runekrest');

  return (
    <main className="relative">
      {/* Header */}
      <section className="below-header border-b border-rule">
        <div className="page-shell grid grid-cols-1 gap-8 py-16 lg:grid-cols-12 lg:items-end lg:py-24">
          <div className="lg:col-span-7">
            <h1 className="font-display text-display font-medium leading-[1.02] text-ink">How things are made.</h1>
          </div>
          <p className="max-w-xl text-lead leading-relaxed text-muted lg:col-span-5">
            Small runs, real materials and processes we can inspect. Craft is not a finish applied at the end; it is
            how each part is chosen, cut and put together.
          </p>
        </div>
      </section>

      {/* Wide photograph */}
      <figure className="page-shell pt-10 lg:pt-14">
        <div className="aspect-[16/9] overflow-hidden border border-rule lg:aspect-[21/9]">
          <img
            className="photo-mono h-full w-full object-cover"
            src={assetUrl('/images/pegboard.jpg')}
            alt="Pliers, wrenches and screwdrivers hung in order on a perforated workshop pegboard"
            width="1920"
            height="1280"
          />
        </div>
        <figcaption className="mt-3 text-xs leading-relaxed text-muted">
          Workshop wall, tools in order. Photograph by Shixart1985, CC BY 2.0.
        </figcaption>
      </figure>

      {/* Process ledger */}
      <section className="page-shell grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-4">
          <h2 className="font-display text-section font-medium leading-[1.06] text-ink">From drawing to bench.</h2>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-muted">
            Four stages, each kept close enough to see. Nothing is rushed to a launch date.
          </p>
        </div>
        <ol className="ledger lg:col-span-8">
          {STEPS.map((step, index) => (
            <li
              key={step.name}
              className="ledger__row grid grid-cols-1 gap-x-6 gap-y-2 py-6 md:grid-cols-12 md:items-baseline"
            >
              <span className="font-sans text-xs tabular-nums text-muted md:col-span-1">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="font-display text-2xl leading-snug text-ink md:col-span-4">{step.name}</h3>
              <p className="text-sm leading-relaxed text-muted md:col-span-7">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Materials spread */}
      <section className="border-y border-rule bg-paper-2">
        <div className="page-shell grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28">
          <figure className="lg:col-span-5">
            <div className="aspect-[4/5] overflow-hidden border border-rule">
              <img
                className="photo-mono h-full w-full object-cover"
                src={assetUrl('/images/goldsmith.jpg')}
                alt="A goldsmith’s hands engraving a ring with fine hand tools"
                loading="lazy"
                width="1920"
                height="1280"
              />
            </div>
            <figcaption className="mt-3 text-xs leading-relaxed text-muted">
              Engraving a ring by hand. Photograph by SerChevalerie, CC0.
            </figcaption>
          </figure>

          <div className="lg:col-span-6 lg:col-start-7">
            <h2 className="font-display text-section font-medium leading-[1.06] text-ink">Honest materials.</h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
              We choose materials for how they behave over years, not how they photograph on day one. Metal is left
              unfinished where it should patina; timber is oiled rather than lacquered; leather is tanned without a
              plastic topcoat.
            </p>
            <dl className="ledger mt-8">
              {MATERIALS.map((material) => (
                <div
                  key={material.term}
                  className="ledger__row grid grid-cols-1 gap-x-6 gap-y-1 py-4 md:grid-cols-12 md:items-baseline"
                >
                  <dt className="font-display text-xl leading-snug text-ink md:col-span-4">{material.term}</dt>
                  <dd className="text-sm leading-relaxed text-muted md:col-span-8">{material.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Longevity */}
      <section className="page-shell grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28">
        <figure className="lg:col-span-5 lg:order-2">
          <div className="aspect-[4/3] overflow-hidden border border-rule">
            <img
              className="photo-mono h-full w-full object-cover"
              src={assetUrl('/images/hand-plane.jpg')}
              alt="A worn wooden hand plane resting in curled shavings on an old workbench"
              loading="lazy"
              width="1920"
              height="1280"
            />
          </div>
          <figcaption className="mt-3 text-xs leading-relaxed text-muted">
            A working hand plane, worn smooth by use. Photograph by Rod Waddington, CC BY-SA 2.0.
          </figcaption>
        </figure>

        <div className="lg:col-span-6 lg:order-1">
          <h2 className="font-display text-section font-medium leading-[1.06] text-ink">Built to be opened.</h2>
          <p className="mt-6 text-lead leading-relaxed text-ink-2">
            A well-made tool shows its history. Edges soften, brass darkens, timber deepens. What matters is that
            wear can be answered: fasteners can be undone, worn parts replaced and surfaces re-oiled.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted">
            That is why our keyboards use standard hot-swap switches and documented firmware, why the wrist rest
            sits on replaceable cork, and why we keep spare parts on the shelf. Longevity is a construction decision
            before it is a promise.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/support#warranty" className="btn-primary">
              Warranty & repairs
            </Link>
            <Link to="/shop" className="btn-ghost">
              View the collection
            </Link>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="border-t border-rule bg-ink text-paper">
        <div className="page-shell flex flex-col justify-between gap-8 py-16 md:flex-row md:items-end lg:py-20">
          <div>
            <h2 className="font-display text-section font-medium leading-[1.06] text-paper">
              Precision is a habit, not a feature.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-paper/70">
              Read more about the studio and the people who stand behind the work.
            </p>
          </div>
          <Link
            to="/about"
            className="btn-ghost self-start border-paper text-paper hover:bg-paper hover:text-ink md:self-auto"
          >
            About the studio
          </Link>
        </div>
      </section>
    </main>
  );
}
