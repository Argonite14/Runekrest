import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../lib/config';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import useEscapeKey from '../hooks/useEscapeKey';

const PRINCIPLES = [
  {
    label: '01 · Calibration',
    title: 'Measured restraint',
    body: 'We work to an 8-unit grid that mirrors proportions found in Viking shipbuilding. Precision is a discipline, not just a metric.',
  },
  {
    label: '02 · Materiality',
    title: 'Forged elements',
    body: 'Obsidian, burnished gold and frosted glass form our physical and digital palette. We choose materials that age with dignity and hold their story.',
  },
  {
    label: '03 · Resonance',
    title: 'Acoustic logic',
    body: 'Every interaction is designed to feel physical. The click of a toggle, the slide of a panel — all tuned to the feel of stone on stone.',
  },
];

export default function About() {
  useDocumentTitle('About the studio | Runekrest');
  const [modalOpen, setModalOpen] = useState(false);

  const closeModal = useCallback(() => setModalOpen(false), []);
  useLockBodyScroll(modalOpen);
  useEscapeKey(closeModal, modalOpen);

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative flex h-[70vh] flex-col items-center justify-center px-6 text-center">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            className="h-full w-full object-cover grayscale opacity-40"
            alt="Misty cliffs in Norway"
            src={assetUrl('/images/misty-cliffs.jpg')}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-obsidian-deep/80 via-obsidian-deep/30 to-background"></div>
        </div>
        <div className="relative z-20 max-w-3xl space-y-4">
          <p className="eyebrow">About Runekrest</p>
          <h1 className="font-display text-4xl leading-tight text-on-surface md:text-7xl">
            Forged in the <span className="text-primary">hidden vaults</span>
          </h1>
          <div className="mx-auto mt-8 h-px w-16 bg-primary"></div>
        </div>
      </section>

      {/* Brand story */}
      <section className="page-shell grid grid-cols-1 gap-12 py-24 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-display text-3xl leading-tight text-primary md:text-5xl">
            The convergence of cold steel and elder runes
          </h2>
        </div>
        <div className="space-y-6 lg:col-span-7">
          <p className="text-base leading-relaxed text-on-surface-variant md:text-lg">
            Runekrest was founded on a simple idea: modern engineering often lacks soul, and older traditions
            often lack precision. Our team of engineers and historians works between the laboratory and the
            longhouse.
          </p>
          <p className="text-base leading-relaxed text-on-surface-variant md:text-lg">
            Every instrument we calibrate, every piece we restore and every interface we design is an exercise in
            precision tempered by the ethereal. We build objects meant to carry the weight of the past into the
            future.
          </p>
          <div className="flex flex-wrap gap-10 border-t border-glass-stroke pt-8">
            <div>
              <p className="text-sm text-outline">Founder</p>
              <p className="mt-1 font-display text-xl text-on-surface">Erik Thorsen</p>
            </div>
            <div>
              <p className="text-sm text-outline">Founder</p>
              <p className="mt-1 font-display text-xl text-on-surface">Aria Vane</p>
            </div>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="relative overflow-hidden bg-surface-container-lowest py-24">
        <div className="page-shell">
          <div className="mb-12 border-b border-glass-stroke pb-8">
            <p className="eyebrow">How we work</p>
            <h2 className="mt-3 max-w-xl font-display text-3xl leading-tight text-on-surface md:text-4xl">
              Three principles behind every piece
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PRINCIPLES.map((principle) => (
              <div key={principle.title} className="card p-8">
                <p className="text-sm text-primary">{principle.label}</p>
                <h3 className="mb-4 mt-3 font-display text-2xl text-on-surface">{principle.title}</h3>
                <p className="text-sm leading-relaxed text-on-surface-variant">{principle.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founding philosophy */}
      <section className="relative overflow-hidden bg-obsidian-deep py-32">
        <div className="page-shell">
          <div className="mx-auto max-w-4xl text-center">
            <p className="eyebrow">Our philosophy</p>
            <blockquote className="mb-12 mt-6 font-display text-2xl leading-tight text-on-surface md:text-5xl">
              “We do not build for the next quarter. We build for the next{' '}
              <span className="text-primary">millennium</span>, using the ghosts of the past as our blueprints.”
            </blockquote>
          </div>
        </div>
      </section>

      {/* Visuals & specs */}
      <section className="page-shell grid grid-cols-1 items-center gap-12 py-24 lg:grid-cols-2 lg:gap-16">
        <div className="overflow-hidden rounded-2xl border border-glass-stroke">
          <img
            className="aspect-square w-full object-cover"
            alt="Titanium and gold mechanism detail"
            src={assetUrl('/images/detail-talisman.jpg')}
            loading="lazy"
          />
        </div>
        <div className="space-y-8">
          <div>
            <p className="eyebrow">Materials &amp; finish</p>
            <h2 className="mt-3 font-display text-3xl leading-tight text-on-surface md:text-4xl">
              The soul in the machine
            </h2>
          </div>
          <p className="text-base leading-relaxed text-on-surface-variant">
            Every physical component produced by Runekrest Engineering undergoes a 48-hour cold-tempering
            process inspired by the glacial formation of the Scandinavian fjords. It isn’t just about structural
            integrity — it’s about giving the object the weight of time.
          </p>
          <ul className="space-y-5">
            <li className="flex items-start gap-4">
              <span className="material-symbols-outlined text-xl text-outline">check_circle</span>
              <div>
                <h3 className="text-sm font-medium text-on-surface md:text-base">Thermal stress testing</h3>
                <p className="mt-1 text-sm text-on-surface-variant">
                  Simulating the extreme shifts from Arctic nights to volcanic geothermal springs.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <span className="material-symbols-outlined text-xl text-outline">check_circle</span>
              <div>
                <h3 className="text-sm font-medium text-on-surface md:text-base">Geometric harmonisation</h3>
                <p className="mt-1 text-sm text-on-surface-variant">
                  Alignment based on ancient rune-stave geometries and modern fractal math.
                </p>
              </div>
            </li>
          </ul>
          <button type="button" onClick={() => setModalOpen(true)} className="btn-ghost">
            View all specifications
          </button>
        </div>
      </section>

      {/* Shop CTA */}
      <section className="page-shell pb-24">
        <div className="panel p-10 text-center md:p-16">
          <p className="eyebrow">The archives are open</p>
          <h2 className="mb-6 mt-3 font-display text-3xl text-on-surface md:text-5xl">Bring an artifact home</h2>
          <p className="mx-auto mb-8 max-w-xl text-base leading-relaxed text-on-surface-variant">
            Every piece in the collection is produced in numbered runs and inspected before it leaves the studio.
            Browse the current collection, or read the field manual for shipping and warranty details.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/shop" className="btn-primary">
              Shop the collection
            </Link>
            <Link to="/support" className="btn-ghost">
              Read the field manual
            </Link>
          </div>
        </div>
      </section>

      {/* Specifications modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-background/90 p-6 backdrop-blur-md animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-specs-title"
          onClick={closeModal}
        >
          <div
            className="panel relative max-h-[90vh] w-full max-w-lg overflow-y-auto p-8 animate-scale-in"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeModal}
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface"
              aria-label="Close specifications"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <p className="eyebrow">Talisman RK-880</p>
            <h3 id="about-specs-title" className="mb-6 mt-2 font-display text-2xl text-on-surface">
              Specifications
            </h3>
            <dl className="space-y-4 text-sm text-on-surface-variant">
              {[
                ['Material', 'Grade 5 anodized titanium'],
                ['Inlay', 'Burnished 24k gold bands'],
                ['Engraving', 'Laser-cut Futhark staves'],
                ['Frequency', '7.4 Hz geothermic resonance'],
                ['Temperature range', '−40°C to +85°C'],
                ['Geometric error', '< 0.0002 mm fractal match'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-glass-stroke pb-3">
                  <dt>{label}</dt>
                  <dd className="text-right text-on-surface">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/product/talisman-rk-880" onClick={closeModal} className="btn-primary flex-1">
                View Talisman
              </Link>
              <button type="button" onClick={closeModal} className="btn-ghost flex-1">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
