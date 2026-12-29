import { Link } from 'react-router-dom';
import { STORE, IS_MOCK_CHECKOUT } from '../lib/config';
import { formatMoney } from '../lib/format';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Reveal from '../components/Reveal';

const SECTIONS = [
  { id: 'shipping', code: '01', title: 'Dispatch & Delivery', icon: 'local_shipping' },
  { id: 'returns', code: '02', title: 'Returns Protocol', icon: 'assignment_return' },
  { id: 'warranty', code: '03', title: 'Forge Warranty', icon: 'verified_user' },
  { id: 'faq', code: '04', title: 'Frequently Asked', icon: 'help' },
  { id: 'terms', code: '05', title: 'Terms of Acquisition', icon: 'gavel' },
  { id: 'privacy', code: '06', title: 'Data Protocol', icon: 'shield_lock' },
];

const FAQ_ITEMS = [
  {
    q: 'How do I choose the right size?',
    a: 'Apparel and footwear run true to size. The Sigil Heavyweight Tee is cut with a structured box pattern — if you prefer a closer fit, size down; if you layer over hoodies, size up. Runestride Footwear uses EU sizing; if you sit between sizes, take the larger one. The Aether Headphones ship with one detachable braided cable in your chosen termination.',
  },
  {
    q: 'Are numbered editions restocked?',
    a: 'No. The Chronos Rune Watch is capped at fifty pieces, and each Talisman RK-880 is hand-numbered. Once the vault count for an edition reaches zero, that run is retired. Standard apparel and footwear are restocked when fabrication capacity allows.',
  },
  {
    q: 'Is checkout secure?',
    a: IS_MOCK_CHECKOUT
      ? 'This site is currently running in demo mode with a simulated payment vault: no card details are requested, nothing is charged, and receipts are stored only in this browser. When connected to a backend, payment is completed on a hosted payment partner page (such as Stripe Checkout) so card details never touch Runekrest servers.'
      : 'Payment is completed on our payment partner’s hosted checkout page. Card details are entered there and never touch Runekrest servers. Orders are confirmed only after the payment partner verifies the authorization.',
  },
  {
    q: 'Which payment methods do you accept?',
    a: IS_MOCK_CHECKOUT
      ? 'No real payment is taken in demo mode. In production, the hosted payment partner accepts major debit and credit cards, wallets such as Apple Pay and Google Pay, and other methods enabled in the partner dashboard.'
      : 'The hosted payment partner accepts major debit and credit cards, wallets such as Apple Pay and Google Pay, and other methods enabled in the partner dashboard. All charges are settled in USD.',
  },
  {
    q: 'How do rune codes work?',
    a: 'Enter a rune code in the acquisition manifest or at checkout. One code applies per order and codes cannot be stacked. During the demo, RUNE10 takes 10% off merchandise and NORTH50 takes $50 off orders of $500 or more. Real codes are validated by the backend and re-checked when the order is authorized.',
  },
  {
    q: 'When is the Void Carry Case released?',
    a: 'The Void Carry Case is still sealed in calibration. The unlock sequence completes on 03.21.27. Send a message through the contact terminal and we will register your interest for the first allocation.',
  },
  {
    q: 'How do I track my order?',
    a: IS_MOCK_CHECKOUT
      ? 'Demo orders live only in this browser and are not dispatched. In production, a tracking link is emailed as soon as the courier scans your parcel, and the receipt page shows the chosen delivery method and estimate. Keep your order reference (RK-YY-XXXXX) handy for any enquiry.'
      : 'A tracking link is emailed as soon as the courier scans your parcel. Your receipt page also shows the chosen delivery method and estimate. Keep your order reference (RK-YY-XXXXX) handy for any enquiry.',
  },
];

function SectionHeading({ code, title, icon }) {
  return (
    <div className="flex items-center gap-4 mb-6">
      <div className="w-10 h-10 border border-glass-stroke flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined text-primary text-xl">{icon}</span>
      </div>
      <div>
        <span className="font-label-technical text-[9px] text-outline uppercase tracking-[0.3em] block mb-1">
          Section {code}
        </span>
        <h2 className="font-headline-lg text-2xl md:text-3xl text-on-surface leading-tight">{title}</h2>
      </div>
    </div>
  );
}

function SubHeading({ children }) {
  return (
    <h3 className="font-label-technical text-[10px] text-primary uppercase tracking-[0.25em] mt-7 mb-3 first:mt-0">
      {children}
    </h3>
  );
}

export default function Support() {
  useDocumentTitle('Field Manual & Support | Runekrest');

  const standard = STORE.shippingMethods[0];
  const express = STORE.shippingMethods[1];

  return (
    <div className="relative">
      <div className="absolute inset-0 noise-bg pointer-events-none"></div>

      <main className="relative z-10 pt-28 md:pt-36 pb-24 px-6 md:px-margin-desktop max-w-container-max mx-auto">
        {/* Page hero */}
        <section className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <span className="font-label-technical text-xs text-primary uppercase tracking-[0.3em] block mb-4">
                Client Care // Field Manual
              </span>
              <h1 className="font-display-lg text-4xl md:text-7xl text-on-surface leading-none select-none">
                Field Manual
              </h1>
              <p className="mt-6 text-on-surface-variant max-w-xl font-body-md text-sm md:text-base leading-relaxed">
                Dispatch times, returns, warranty coverage and the protocols behind every acquisition. If the answer
                is not here, the studio terminal is always open.
              </p>
            </div>
            <div className="flex flex-col md:items-end gap-2 text-left md:text-right font-label-technical text-[10px] text-outline select-none shrink-0">
              <span>DOC_REF: RK-FM-01</span>
              <span>REVISION: 2026.12</span>
              <span className="text-primary">SUPPORT_STATUS: ONLINE</span>
            </div>
          </div>
          <div className="technical-ruler"></div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-start">
          {/* Table of contents */}
          <aside className="lg:col-span-3 lg:sticky lg:top-28">
            <nav aria-label="Field manual sections" className="glass-panel p-5 md:p-6">
              <p className="font-label-technical text-[10px] text-outline uppercase tracking-[0.3em] mb-4">Index</p>
              <ul className="space-y-1">
                {SECTIONS.map((section) => (
                  <li key={section.id}>
                    <Link
                      to={`/support#${section.id}`}
                      className="group flex items-center justify-between gap-3 py-2.5 border-b border-glass-stroke/20 font-label-technical text-[11px] uppercase tracking-[0.15em] text-on-surface-variant hover:text-primary transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-outline/70 text-[9px]">{section.code}</span>
                        {section.title}
                      </span>
                      <span className="material-symbols-outlined text-sm text-outline/50 group-hover:text-primary transition-colors">
                        arrow_forward
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-5 border-t border-glass-stroke/30">
                <p className="font-label-technical text-[9px] text-outline uppercase tracking-[0.2em] mb-3">
                  Direct Signal
                </p>
                <a
                  href={`mailto:${STORE.email}`}
                  className="font-label-technical text-[11px] text-primary hover:opacity-80 transition-opacity break-all"
                >
                  {STORE.email}
                </a>
                <Link
                  to="/contact"
                  className="btn-ghost mt-4 w-full py-2.5 text-center font-label-technical text-[10px] uppercase tracking-[0.18em] flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-base">alternate_email</span>
                  Open Terminal
                </Link>
              </div>
            </nav>
          </aside>

          {/* Sections */}
          <div className="lg:col-span-9 space-y-8">
            {/* 01 Shipping */}
            <Reveal as="section" id="shipping" className="glass-panel p-6 md:p-9 scroll-mt-28">
              <SectionHeading code="01" title="Dispatch & Delivery" icon="local_shipping" />
              <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed">
                Every artifact is inspected, sealed and handed to the courier from the Iron Vault within 48 hours of
                authorization (Monday–Friday, excluding Norwegian public holidays). Orders placed on weekends are
                processed on the next business day.
              </p>

              <SubHeading>Delivery Options</SubHeading>
              <div className="overflow-x-auto border border-glass-stroke/40">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-glass-stroke/40 bg-obsidian-deep/50">
                      <th className="px-4 py-3 font-label-technical text-[9px] uppercase tracking-[0.2em] text-outline font-medium">
                        Method
                      </th>
                      <th className="px-4 py-3 font-label-technical text-[9px] uppercase tracking-[0.2em] text-outline font-medium">
                        ETA
                      </th>
                      <th className="px-4 py-3 font-label-technical text-[9px] uppercase tracking-[0.2em] text-outline font-medium">
                        Cost
                      </th>
                    </tr>
                  </thead>
                  <tbody className="font-label-technical text-[11px] tracking-wide">
                    <tr className="border-b border-glass-stroke/20">
                      <td className="px-4 py-3.5 text-on-surface">{standard.name}</td>
                      <td className="px-4 py-3.5 text-on-surface-variant">{standard.eta}</td>
                      <td className="px-4 py-3.5 text-on-surface">
                        {formatMoney(standard.price)}
                        <span className="block text-[9px] text-primary mt-0.5">
                          Complimentary over {formatMoney(STORE.freeShippingThreshold)}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3.5 text-on-surface">{express.name}</td>
                      <td className="px-4 py-3.5 text-on-surface-variant">{express.eta}</td>
                      <td className="px-4 py-3.5 text-on-surface">{formatMoney(express.price)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <ul className="mt-6 space-y-3 font-body-md text-sm text-on-surface-variant leading-relaxed">
                <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-primary text-lg shrink-0 mt-0.5">check_circle</span>
                  <span>
                    Tracking telemetry is emailed the moment the shipping label is created. Standard parcels are
                    tracked door to door; Express requires a signature on delivery.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-primary text-lg shrink-0 mt-0.5">check_circle</span>
                  <span>
                    We currently dispatch to Norway, the United States, the United Kingdom, Canada, the EU, Australia,
                    Japan and Singapore. Additional destinations can be arranged through the contact terminal.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-primary text-lg shrink-0 mt-0.5">check_circle</span>
                  <span>
                    International orders may attract import duties and taxes levied by the destination customs
                    authority. These are the responsibility of the recipient and are not included in the order total.
                  </span>
                </li>
              </ul>
            </Reveal>

            {/* 02 Returns */}
            <Reveal as="section" id="returns" className="glass-panel p-6 md:p-9 scroll-mt-28">
              <SectionHeading code="02" title="Returns Protocol" icon="assignment_return" />
              <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed">
                If an artifact is not right, you have <span className="text-primary">30 days from delivery</span> to
                return it. Items must be unused, in their original condition, with all tags, seals and packaging
                intact.
              </p>

              <SubHeading>Initiating a Return</SubHeading>
              <ol className="space-y-3 font-body-md text-sm text-on-surface-variant leading-relaxed list-none">
                {[
                  'Signal the studio through the contact terminal or email nexus@runekrest.no with your order reference (RK-YY-XXXXX) and the reason for return.',
                  'We reply within two business days with a return authorization number and the correct intake address.',
                  'Pack the artifact securely, include the authorization number inside the parcel, and send it with a tracked service.',
                  'Once inspected, we refund the merchandise total to the original payment method within 5–10 business days. Original delivery charges are refunded only when the item is faulty or incorrect.',
                ].map((step, index) => (
                  <li key={step} className="flex items-start gap-4">
                    <span className="font-label-technical text-[10px] text-primary border border-primary/30 w-7 h-7 flex items-center justify-center shrink-0 mt-0.5">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <SubHeading>Exclusions</SubHeading>
              <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                Hand-numbered or engraved pieces, worn footwear and apparel without tags, and items damaged through
                misuse cannot be returned for change of mind. Faulty items are always handled under the Forge
                Warranty. Return shipping is paid by the customer unless the item arrived damaged or incorrect.
              </p>
            </Reveal>

            {/* 03 Warranty */}
            <Reveal as="section" id="warranty" className="glass-panel p-6 md:p-9 scroll-mt-28">
              <SectionHeading code="03" title="Forge Warranty" icon="verified_user" />
              <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed">
                Every Runekrest artifact carries a <span className="text-primary">two-year limited Forge Warranty</span>{' '}
                from the date of delivery against defects in materials and workmanship under normal use.
              </p>

              <SubHeading>What Is Covered</SubHeading>
              <ul className="grid sm:grid-cols-2 gap-3 font-body-md text-sm text-on-surface-variant leading-relaxed">
                {[
                  'Chronos Rune Watch — movement, hands, crown and crystal delamination',
                  'Aether Headphones — drivers, housing and factory cabling',
                  'Sigil Heavyweight Tee & Runestride Footwear — stitching, seams and hardware',
                  'Talisman RK-880 — structure, inlay seating and engraving integrity',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-primary text-base shrink-0 mt-0.5">check</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <SubHeading>What Is Not Covered</SubHeading>
              <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                Accidental damage, cosmetic wear such as scratches and patina, water damage beyond the stated rating,
                damage from unauthorised repair or modification, and normal battery or pad consumption. Proof of
                purchase from Runekrest or an authorised stockist is required.
              </p>

              <SubHeading>Making a Claim</SubHeading>
              <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                Send your order reference, a description of the fault and clear photographs through the contact
                terminal. We will repair the artifact, replace it with an equivalent piece where available, or refund
                the purchase price if neither is possible. Out-of-warranty servicing is available for watches and
                headphones at cost — request a service estimate any time.
              </p>
            </Reveal>

            {/* 04 FAQ */}
            <Reveal as="section" id="faq" className="glass-panel p-6 md:p-9 scroll-mt-28">
              <SectionHeading code="04" title="Frequently Asked" icon="help" />
              <div className="border-t border-glass-stroke/30">
                {FAQ_ITEMS.map((item) => (
                  <details key={item.q} className="group border-b border-glass-stroke/30">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-label-technical text-[11px] uppercase tracking-[0.15em] text-on-surface hover:text-primary transition-colors [&::-webkit-details-marker]:hidden">
                      <span>{item.q}</span>
                      <span className="material-symbols-outlined text-lg text-primary transition-transform duration-300 group-open:rotate-180 shrink-0">
                        expand_more
                      </span>
                    </summary>
                    <p className="pb-5 pr-8 font-body-md text-sm text-on-surface-variant leading-relaxed">{item.a}</p>
                  </details>
                ))}
              </div>
            </Reveal>

            {/* 05 Terms */}
            <Reveal as="section" id="terms" className="glass-panel p-6 md:p-9 scroll-mt-28">
              <SectionHeading code="05" title="Terms of Acquisition" icon="gavel" />
              <div className="space-y-5 font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed">
                <p>
                  All prices are shown in US dollars (USD) and exclude sales tax and delivery unless stated otherwise.
                  Estimated tax is calculated at checkout; the final amount is confirmed before authorization. We
                  reserve the right to correct pricing errors and to cancel orders placed at an obviously incorrect
                  price, with a full refund.
                </p>
                <p>
                  Your order is an offer to buy. Acceptance occurs only when the order is confirmed and a receipt is
                  issued. Until then, stock is not reserved and an artifact may sell out while an order is pending.
                  Each numbered edition is limited to the quantity stated on its product page, and we may limit
                  quantities per customer.
                </p>
                <p>
                  Promotional rune codes are valid for one use per order, cannot be combined, and may be withdrawn at
                  any time. If a code is applied to an order that is later cancelled or returned, the discount is not
                  reissued.
                </p>
                <p>
                  Nothing in these terms limits rights you have under mandatory consumer protection law in your country
                  of residence. These terms are governed by Norwegian law.
                </p>
              </div>
              {IS_MOCK_CHECKOUT ? (
                <div className="mt-7 flex items-start gap-3 border border-primary/25 bg-primary/5 px-4 py-3.5">
                  <span className="material-symbols-outlined text-primary text-lg shrink-0">science</span>
                  <p className="font-label-technical text-[10px] text-primary/90 leading-relaxed tracking-wide">
                    DEMO NOTICE // Checkout currently runs against a simulated payment vault. Orders placed here are
                    demonstrations only, are not binding, and are stored solely in this browser.
                  </p>
                </div>
              ) : null}
            </Reveal>

            {/* 06 Privacy */}
            <Reveal as="section" id="privacy" className="glass-panel p-6 md:p-9 scroll-mt-28">
              <SectionHeading code="06" title="Data Protocol" icon="shield_lock" />
              <div className="space-y-5 font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed">
                <p>
                  We collect only what an acquisition needs: your name, email address, optional phone number and
                  shipping address, plus the contents of any message you send through the contact terminal or registry
                  form. We use it to fulfil orders, provide support and — only if you join the registry — send occasional
                  dispatches about new drops. You can leave the registry at any time.
                </p>
                <p>
                  Payment card details are never entered on or transmitted through Runekrest servers. When hosted
                  checkout is active, payment is processed by our payment partner on their own secure page; we receive
                  only a confirmation reference and the last digits and brand of the card for your receipt.
                </p>
                <p>
                  {IS_MOCK_CHECKOUT
                    ? 'In this demo build, your cart, applied rune code and order receipts are stored only in this browser’s localStorage. Nothing is sent to a server. Clearing site data removes them permanently.'
                    : 'Your manifest is kept in this browser’s localStorage so it survives a refresh. Contact and newsletter messages are transmitted to our backend for handling.'}
                </p>
                <p>
                  We do not sell personal data. To request a copy of the data we hold about you, or to ask us to erase
                  it, signal the studio through the contact terminal.
                </p>
              </div>
            </Reveal>

            {/* Closing CTA */}
            <section className="glass-panel corner-brackets p-8 md:p-10 text-center relative overflow-hidden">
              <div className="absolute inset-0 noise-bg pointer-events-none"></div>
              <div className="relative z-10">
                <span className="font-label-technical text-primary uppercase tracking-[0.3em] block mb-3 text-xs">
                  Still Need a Signal?
                </span>
                <h2 className="font-headline-lg text-2xl md:text-4xl text-on-surface mb-4">The terminal is open</h2>
                <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed max-w-lg mx-auto mb-8">
                  Order questions, sizing advice, warranty claims or press enquiries — send a packet and a
                  representative will signal back within two business days.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    to="/contact"
                    className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest"
                  >
                    Contact the Studio
                  </Link>
                  <Link
                    to="/shop"
                    className="btn-ghost px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest"
                  >
                    Enter the Archives
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
