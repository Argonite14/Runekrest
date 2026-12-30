import { Link } from 'react-router-dom';
import { STORE, IS_MOCK_CHECKOUT } from '../lib/config';
import { formatMoney } from '../lib/format';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Reveal from '../components/Reveal';

const SECTIONS = [
  { id: 'shipping', title: 'Shipping & delivery', icon: 'local_shipping' },
  { id: 'returns', title: 'Returns', icon: 'assignment_return' },
  { id: 'warranty', title: 'Warranty', icon: 'verified_user' },
  { id: 'faq', title: 'FAQ', icon: 'help' },
  { id: 'terms', title: 'Terms', icon: 'gavel' },
  { id: 'privacy', title: 'Privacy', icon: 'shield_lock' },
];

const FAQ_ITEMS = [
  {
    q: 'How do I choose the right size?',
    a: 'Apparel and footwear run true to size. The Sigil Heavyweight Tee is cut with a structured box pattern — if you prefer a closer fit, size down; if you layer over hoodies, size up. Runestride Footwear uses EU sizing; if you sit between sizes, take the larger one. The Aether Headphones ship with one detachable braided cable in your chosen termination.',
  },
  {
    q: 'Are numbered editions restocked?',
    a: 'No. The Chronos Rune Watch is capped at fifty pieces, and each Talisman RK-880 is hand-numbered. Once the stock for an edition reaches zero, that run is retired. Standard apparel and footwear are restocked when fabrication capacity allows.',
  },
  {
    q: 'Is checkout secure?',
    a: IS_MOCK_CHECKOUT
      ? 'This site is currently running in demo mode: no card details are requested, nothing is charged, and receipts are stored only in this browser. When connected to a backend, payment is completed on a hosted payment partner page (such as Stripe Checkout) so card details never touch Runekrest servers.'
      : 'Payment is completed on our payment partner’s hosted checkout page. Card details are entered there and never touch Runekrest servers. Orders are confirmed only after the payment partner verifies the authorization.',
  },
  {
    q: 'Which payment methods do you accept?',
    a: IS_MOCK_CHECKOUT
      ? 'No real payment is taken in demo mode. In production, the hosted payment partner accepts major debit and credit cards, wallets such as Apple Pay and Google Pay, and other methods enabled in the partner dashboard.'
      : 'The hosted payment partner accepts major debit and credit cards, wallets such as Apple Pay and Google Pay, and other methods enabled in the partner dashboard. All charges are settled in USD.',
  },
  {
    q: 'How do promo codes work?',
    a: 'Enter a promo code in your cart or at checkout. One code applies per order and codes cannot be stacked. During the demo, RUNE10 takes 10% off merchandise and NORTH50 takes $50 off orders of $500 or more. Real codes are validated by the backend and re-checked when the order is authorized.',
  },
  {
    q: 'When is the Void Carry Case released?',
    a: 'The Void Carry Case is scheduled for spring 2027. Send a message through the contact page and we will let you know when it is available.',
  },
  {
    q: 'How do I track my order?',
    a: IS_MOCK_CHECKOUT
      ? 'Demo orders live only in this browser and are not dispatched. In production, a tracking link is emailed as soon as the courier scans your parcel, and the receipt page shows the chosen delivery method and estimate. Keep your order reference (RK-YY-XXXXX) handy for any enquiry.'
      : 'A tracking link is emailed as soon as the courier scans your parcel. Your receipt page also shows the chosen delivery method and estimate. Keep your order reference (RK-YY-XXXXX) handy for any enquiry.',
  },
];

function SectionHeading({ title, icon }) {
  return (
    <div className="mb-6 flex items-center gap-4 border-b border-glass-stroke pb-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-glass-stroke text-outline">
        <span className="material-symbols-outlined text-xl">{icon}</span>
      </div>
      <h2 className="font-display text-2xl leading-tight text-on-surface md:text-3xl">{title}</h2>
    </div>
  );
}

function SubHeading({ children }) {
  return <h3 className="mb-3 mt-8 text-base font-medium text-on-surface first:mt-0">{children}</h3>;
}

export default function Support() {
  useDocumentTitle('Support | Runekrest');

  const standard = STORE.shippingMethods[0];
  const express = STORE.shippingMethods[1];

  return (
    <main className="page-shell relative z-10 pb-24 pt-28 md:pt-36">
      {/* Page header */}
      <section className="mb-12 border-b border-glass-stroke pb-10">
        <div className="max-w-2xl">
          <p className="eyebrow">Client care</p>
          <h1 className="mt-4 font-display text-4xl leading-[1.05] text-on-surface md:text-6xl">Field manual</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-on-surface-variant">
            Shipping times, returns, warranty coverage and the details behind every order. If the answer isn’t
            here, the studio is always happy to help.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 xl:gap-10">
        {/* Table of contents */}
        <aside className="lg:sticky lg:top-24 lg:col-span-3">
          <nav aria-label="Field manual sections" className="panel p-5 md:p-6">
            <p className="mb-3 text-sm font-medium text-on-surface">On this page</p>
            <ul className="space-y-1">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <Link
                    to={`/support#${section.id}`}
                    className="group flex items-center justify-between gap-3 border-b border-glass-stroke py-2.5 text-sm text-on-surface-variant transition-colors duration-150 hover:text-primary"
                  >
                    {section.title}
                    <span className="material-symbols-outlined text-base text-outline transition-colors duration-150 group-hover:text-primary">
                      arrow_forward
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-glass-stroke pt-5">
              <p className="mb-2 text-sm font-medium text-on-surface">Contact</p>
              <a
                href={`mailto:${STORE.email}`}
                className="break-all text-sm text-primary transition-colors duration-150 hover:text-on-surface"
              >
                {STORE.email}
              </a>
              <Link to="/contact" className="btn-ghost mt-4 w-full">
                <span className="material-symbols-outlined text-base">alternate_email</span>
                Contact the studio
              </Link>
            </div>
          </nav>
        </aside>

        {/* Sections */}
        <div className="space-y-6 lg:col-span-9">
          {/* Shipping */}
          <Reveal as="section" id="shipping" className="panel scroll-mt-24 p-6 md:p-9">
            <SectionHeading title="Shipping & delivery" icon="local_shipping" />
            <p className="text-sm leading-relaxed text-on-surface-variant md:text-base">
              Every order is inspected, packed and handed to the courier within 48 hours of payment (Monday–Friday,
              excluding Norwegian public holidays). Orders placed on weekends are processed on the next business
              day.
            </p>

            <SubHeading>Delivery options</SubHeading>
            <div className="overflow-x-auto rounded-lg border border-glass-stroke">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-glass-stroke bg-obsidian-deep/50">
                    <th className="px-4 py-3 font-medium text-outline">Method</th>
                    <th className="px-4 py-3 font-medium text-outline">Estimated time</th>
                    <th className="px-4 py-3 font-medium text-outline">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-glass-stroke">
                    <td className="px-4 py-3 text-on-surface">{standard.name}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{standard.eta}</td>
                    <td className="px-4 py-3 text-on-surface">
                      {formatMoney(standard.price)}
                      <span className="mt-0.5 block text-xs text-primary">
                        Free over {formatMoney(STORE.freeShippingThreshold)}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-on-surface">{express.name}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{express.eta}</td>
                    <td className="px-4 py-3 text-on-surface">{formatMoney(express.price)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <ul className="mt-6 space-y-3 text-sm leading-relaxed text-on-surface-variant">
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined mt-0.5 shrink-0 text-lg text-outline">check_circle</span>
                <span>
                  Tracking is emailed the moment the shipping label is created. Standard parcels are tracked door
                  to door; Express requires a signature on delivery.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined mt-0.5 shrink-0 text-lg text-outline">check_circle</span>
                <span>
                  We currently ship to Norway, the United States, the United Kingdom, Canada, the EU, Australia,
                  Japan and Singapore. Other destinations can be arranged through the contact page.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined mt-0.5 shrink-0 text-lg text-outline">check_circle</span>
                <span>
                  International orders may attract import duties and taxes charged by the destination customs
                  authority. These are the responsibility of the recipient and are not included in the order total.
                </span>
              </li>
            </ul>
          </Reveal>

          {/* Returns */}
          <Reveal as="section" id="returns" className="panel scroll-mt-24 p-6 md:p-9">
            <SectionHeading title="Returns" icon="assignment_return" />
            <p className="text-sm leading-relaxed text-on-surface-variant md:text-base">
              If something isn’t right, you have <span className="text-primary">30 days from delivery</span> to return
              it. Items must be unused, in their original condition, with all tags, seals and packaging intact.
            </p>

            <SubHeading>Starting a return</SubHeading>
            <ol className="space-y-3 text-sm leading-relaxed text-on-surface-variant">
              {[
                'Contact the studio through the contact page or email nexus@runekrest.no with your order reference (RK-YY-XXXXX) and the reason for return.',
                'We reply within two business days with a return authorisation number and the correct return address.',
                'Pack the item securely, include the authorisation number inside the parcel, and send it with a tracked service.',
                'Once inspected, we refund the merchandise total to the original payment method within 5–10 business days. Original delivery charges are refunded only when the item is faulty or incorrect.',
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-4">
                  <span className="meta flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-glass-stroke text-xs text-outline">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <SubHeading>Exclusions</SubHeading>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              Hand-numbered or engraved pieces, worn footwear and apparel without tags, and items damaged through
              misuse cannot be returned for change of mind. Faulty items are always handled under the warranty.
              Return shipping is paid by the customer unless the item arrived damaged or incorrect.
            </p>
          </Reveal>

          {/* Warranty */}
          <Reveal as="section" id="warranty" className="panel scroll-mt-24 p-6 md:p-9">
            <SectionHeading title="Warranty" icon="verified_user" />
            <p className="text-sm leading-relaxed text-on-surface-variant md:text-base">
              Every Runekrest piece carries a <span className="text-primary">two-year limited warranty</span> from the
              date of delivery against defects in materials and workmanship under normal use.
            </p>

            <SubHeading>What’s covered</SubHeading>
            <ul className="grid gap-3 text-sm leading-relaxed text-on-surface-variant sm:grid-cols-2">
              {[
                'Chronos Rune Watch — movement, hands, crown and crystal delamination',
                'Aether Headphones — drivers, housing and factory cabling',
                'Sigil Heavyweight Tee & Runestride Footwear — stitching, seams and hardware',
                'Talisman RK-880 — structure, inlay seating and engraving integrity',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined mt-0.5 shrink-0 text-base text-outline">check</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <SubHeading>What’s not covered</SubHeading>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              Accidental damage, cosmetic wear such as scratches and patina, water damage beyond the stated rating,
              damage from unauthorised repair or modification, and normal battery or pad consumption. Proof of
              purchase from Runekrest or an authorised stockist is required.
            </p>

            <SubHeading>Making a claim</SubHeading>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              Send your order reference, a description of the fault and clear photographs through the contact page.
              We will repair the item, replace it with an equivalent piece where available, or refund the purchase
              price if neither is possible. Out-of-warranty servicing is available for watches and headphones at
              cost — request a service estimate any time.
            </p>
          </Reveal>

          {/* FAQ */}
          <Reveal as="section" id="faq" className="panel scroll-mt-24 p-6 md:p-9">
            <SectionHeading title="Frequently asked questions" icon="help" />
            <div className="border-t border-glass-stroke">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q} className="group border-b border-glass-stroke">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-medium text-on-surface transition-colors duration-150 hover:text-primary [&::-webkit-details-marker]:hidden">
                    <span>{item.q}</span>
                    <span className="material-symbols-outlined shrink-0 text-lg text-outline transition-transform duration-200 group-open:rotate-180">
                      expand_more
                    </span>
                  </summary>
                  <p className="pb-5 pr-8 text-sm leading-relaxed text-on-surface-variant">{item.a}</p>
                </details>
              ))}
            </div>
          </Reveal>

          {/* Terms */}
          <Reveal as="section" id="terms" className="panel scroll-mt-24 p-6 md:p-9">
            <SectionHeading title="Terms" icon="gavel" />
            <div className="space-y-5 text-sm leading-relaxed text-on-surface-variant md:text-base">
              <p>
                All prices are shown in US dollars (USD) and exclude sales tax and delivery unless stated otherwise.
                Estimated tax is calculated at checkout; the final amount is confirmed before payment. We reserve
                the right to correct pricing errors and to cancel orders placed at an obviously incorrect price, with
                a full refund.
              </p>
              <p>
                Your order is an offer to buy. Acceptance occurs only when the order is confirmed and a receipt is
                issued. Until then, stock is not reserved and an item may sell out while an order is pending. Each
                numbered edition is limited to the quantity stated on its product page, and we may limit quantities
                per customer.
              </p>
              <p>
                Promotional codes are valid for one use per order, cannot be combined, and may be withdrawn at any
                time. If a code is applied to an order that is later cancelled or returned, the discount is not
                reissued.
              </p>
              <p>
                Nothing in these terms limits rights you have under mandatory consumer protection law in your country
                of residence. These terms are governed by Norwegian law.
              </p>
            </div>
            {IS_MOCK_CHECKOUT ? (
              <div className="mt-7 flex items-start gap-3 rounded-lg border border-primary/25 bg-primary/5 px-4 py-3.5">
                <span className="material-symbols-outlined shrink-0 text-lg text-primary">science</span>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  <span className="font-medium text-on-surface">Demo notice.</span> Checkout currently runs in demo
                  mode. Orders placed here are demonstrations only, are not binding, and are stored solely in this
                  browser.
                </p>
              </div>
            ) : null}
          </Reveal>

          {/* Privacy */}
          <Reveal as="section" id="privacy" className="panel scroll-mt-24 p-6 md:p-9">
            <SectionHeading title="Privacy" icon="shield_lock" />
            <div className="space-y-5 text-sm leading-relaxed text-on-surface-variant md:text-base">
              <p>
                We collect only what an order needs: your name, email address, optional phone number and shipping
                address, plus the contents of any message you send through the contact form or newsletter form. We
                use it to fulfil orders, provide support and — only if you subscribe — send occasional updates about
                new releases. You can unsubscribe at any time.
              </p>
              <p>
                Payment card details are never entered on or transmitted through Runekrest servers. When hosted
                checkout is active, payment is processed by our payment partner on their own secure page; we receive
                only a confirmation reference and the last digits and brand of the card for your receipt.
              </p>
              <p>
                {IS_MOCK_CHECKOUT
                  ? 'In this demo build, your cart, applied promo code and order receipts are stored only in this browser’s localStorage. Nothing is sent to a server. Clearing site data removes them permanently.'
                  : 'Your cart is kept in this browser’s localStorage so it survives a refresh. Contact and newsletter messages are transmitted to our backend for handling.'}
              </p>
              <p>
                We do not sell personal data. To request a copy of the data we hold about you, or to ask us to erase
                it, contact the studio.
              </p>
            </div>
          </Reveal>

          {/* Closing CTA */}
          <section className="panel p-8 text-center md:p-10">
            <p className="eyebrow">Still need help?</p>
            <h2 className="mb-4 mt-3 font-display text-2xl text-on-surface md:text-4xl">Get in touch</h2>
            <p className="mx-auto mb-8 max-w-lg text-sm leading-relaxed text-on-surface-variant md:text-base">
              Order questions, sizing advice, warranty claims or press enquiries — send us a message and we’ll reply
              within two business days.
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/contact" className="btn-primary">
                Contact the studio
              </Link>
              <Link to="/shop" className="btn-ghost">
                Browse the shop
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
