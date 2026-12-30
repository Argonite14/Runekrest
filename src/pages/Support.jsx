import { Link } from 'react-router-dom';
import { STORE, IS_MOCK_CHECKOUT } from '../lib/config';
import { formatMoney } from '../lib/format';
import useDocumentTitle from '../hooks/useDocumentTitle';

const SECTIONS = [
  { id: 'shipping', title: 'Shipping & delivery' },
  { id: 'returns', title: 'Returns' },
  { id: 'warranty', title: 'Warranty & repairs' },
  { id: 'faq', title: 'Questions' },
  { id: 'terms', title: 'Terms' },
  { id: 'privacy', title: 'Privacy' },
];

const FAQ_ITEMS = [
  {
    q: 'Which switch type do the keyboards use?',
    a: 'All keyboards use standard MX-compatible 5-pin switches on a hot-swap PCB, so you can change switches at any time with a switch puller and no soldering. Boards ship with factory-lubed linear switches unless otherwise noted on the product page.',
  },
  {
    q: 'Which layouts and keycaps are supported?',
    a: 'The Kiruna 65 is a 65% ANSI layout and the Ledger TKL is a tenkeyless ANSI layout. Both accept standard MX-compatible keycaps. Keycaps are not included; the plate and stabiliser mounts follow standard spacing.',
  },
  {
    q: 'How do I remap keys?',
    a: 'Keyboards and the Foundry Pad run QMK and VIA over USB-C. You can remap keys, layers and the rotary encoder in the browser or with open-source tools. No account or vendor software is required, and the board works without any configuration out of the box.',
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
    q: 'When is the Field Case released?',
    a: 'The Field Case is scheduled for spring 2027. Send a message through the contact page and we will let you know when it is available.',
  },
  {
    q: 'How do I track my order?',
    a: IS_MOCK_CHECKOUT
      ? 'Demo orders live only in this browser and are not dispatched. In production, a tracking link is emailed as soon as the courier scans your parcel, and the receipt page shows the chosen delivery method and estimate. Keep your order reference (RK-YY-XXXXX) handy for any enquiry.'
      : 'A tracking link is emailed as soon as the courier scans your parcel. Your receipt page also shows the chosen delivery method and estimate. Keep your order reference (RK-YY-XXXXX) handy for any enquiry.',
  },
];

function SectionHeading({ title }) {
  return <h2 className="mb-6 font-display text-3xl leading-tight text-ink md:text-4xl">{title}</h2>;
}

function SubHeading({ children }) {
  return <h3 className="mb-3 mt-8 text-base font-semibold text-ink first:mt-0">{children}</h3>;
}

export default function Support() {
  useDocumentTitle('Maker’s promise & support | Runekrest');

  const standard = STORE.shippingMethods[0];
  const express = STORE.shippingMethods[1];

  return (
    <main className="page-shell relative z-10 pb-24 pt-28 md:pt-36">
      {/* Page header */}
      <section className="mb-12 grid grid-cols-1 gap-6 border-b border-ink pb-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h1 className="font-display text-display font-medium leading-[1.02] text-ink">The maker’s promise.</h1>
        </div>
        <p className="max-w-xl text-base leading-relaxed text-muted lg:col-span-5">
          We stand behind everything we make. Here is what that means in practice: how orders are sent, what happens
          if something isn’t right, and how we keep objects working for years.
        </p>
      </section>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 xl:gap-14">
        {/* Table of contents */}
        <aside className="lg:sticky lg:top-24 lg:col-span-3">
          <nav aria-label="Support sections" className="border-t border-ink pt-4">
            <p className="mb-3 text-sm font-semibold text-ink">On this page</p>
            <ul>
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <Link
                    to={`/support#${section.id}`}
                    className="block border-b border-rule py-2.5 text-sm text-muted transition-colors duration-150 hover:text-ink"
                  >
                    {section.title}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-rule pt-5">
              <p className="mb-2 text-sm font-semibold text-ink">Contact</p>
              <a
                href={`mailto:${STORE.email}`}
                className="break-all text-sm text-ink underline decoration-accent underline-offset-4 transition-colors duration-150 hover:text-accent"
              >
                {STORE.email}
              </a>
              <Link to="/contact" className="btn-ghost mt-4 w-full">
                Contact the studio
              </Link>
            </div>
          </nav>
        </aside>

        {/* Sections */}
        <div className="lg:col-span-9">
          {/* Shipping */}
          <section id="shipping" className="scroll-mt-24 border-t border-ink pb-12">
            <SectionHeading title="Shipping & delivery" />
            <p className="text-base leading-relaxed text-muted">
              Every order is inspected, packed and handed to the courier within 48 hours of payment (Monday–Friday,
              excluding Norwegian public holidays). Orders placed on weekends are processed on the next business
              day.
            </p>

            <SubHeading>Delivery options</SubHeading>
            <div className="overflow-x-auto border border-rule">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-rule">
                    <th className="px-4 py-3 font-semibold text-ink">Method</th>
                    <th className="px-4 py-3 font-semibold text-ink">Estimated time</th>
                    <th className="px-4 py-3 font-semibold text-ink">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-rule">
                    <td className="px-4 py-3 text-ink">{standard.name}</td>
                    <td className="px-4 py-3 text-muted">{standard.eta}</td>
                    <td className="px-4 py-3 text-ink">
                      {formatMoney(standard.price)}
                      <span className="mt-0.5 block text-xs text-accent">
                        Free over {formatMoney(STORE.freeShippingThreshold)}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-ink">{express.name}</td>
                    <td className="px-4 py-3 text-muted">{express.eta}</td>
                    <td className="px-4 py-3 text-ink">{formatMoney(express.price)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <ul className="mt-6 space-y-3 text-sm leading-relaxed text-muted">
              <li className="border-l-2 border-rule pl-4">
                Tracking is emailed the moment the shipping label is created. Standard parcels are tracked door to
                door; Express requires a signature on delivery.
              </li>
              <li className="border-l-2 border-rule pl-4">
                We currently ship to Norway, the United States, the United Kingdom, Canada, the EU, Australia, Japan
                and Singapore. Other destinations can be arranged through the contact page.
              </li>
              <li className="border-l-2 border-rule pl-4">
                International orders may attract import duties and taxes charged by the destination customs
                authority. These are the responsibility of the recipient and are not included in the order total.
              </li>
            </ul>
          </section>

          {/* Returns */}
          <section id="returns" className="scroll-mt-24 border-t border-ink py-12">
            <SectionHeading title="Returns" />
            <p className="text-base leading-relaxed text-muted">
              If something isn’t right, you have 30 days from delivery to return it. Items must be unused, in their
              original condition, with all tags, seals and packaging intact.
            </p>

            <SubHeading>Starting a return</SubHeading>
            <ol className="space-y-3 text-sm leading-relaxed text-muted">
              {[
                `Contact the studio through the contact page or email ${STORE.email} with your order reference (RK-YY-XXXXX) and the reason for return.`,
                'We reply within two business days with a return authorisation number and the correct return address.',
                'Pack the item securely, include the authorisation number inside the parcel, and send it with a tracked service.',
                'Once inspected, we refund the merchandise total to the original payment method within 5–10 business days. Original delivery charges are refunded only when the item is faulty or incorrect.',
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-4">
                  <span className="meta flex h-7 w-7 shrink-0 items-center justify-center border border-rule text-xs text-muted">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <SubHeading>Exclusions</SubHeading>
            <p className="text-sm leading-relaxed text-muted">
              Hand-numbered or engraved pieces, used switches and keycaps, and items damaged through misuse cannot be
              returned for change of mind. Faulty items are always handled under the warranty. Return shipping is
              paid by the customer unless the item arrived damaged or incorrect.
            </p>
          </section>

          {/* Warranty */}
          <section id="warranty" className="scroll-mt-24 border-t border-ink py-12">
            <SectionHeading title="Warranty & repairs" />
            <p className="text-base leading-relaxed text-muted">
              Every Runekrest piece carries a two-year limited warranty from the date of delivery against defects in
              materials and workmanship under normal use.
            </p>

            <SubHeading>What’s covered</SubHeading>
            <ul className="grid gap-3 text-sm leading-relaxed text-muted sm:grid-cols-2">
              {[
                'Kiruna 65 and Ledger TKL: case threads, PCB, hot-swap sockets and factory assembly',
                'Foundry Pad: PCB, encoder and case hardware',
                'Bench Wrist Rest: timber splitting and cork base separation',
                'Tray No. 1 and Rule No. 1: stitching, edge finish and etching',
              ].map((line) => (
                <li key={line} className="flex items-start gap-3">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent"></span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <SubHeading>What’s not covered</SubHeading>
            <p className="text-sm leading-relaxed text-muted">
              Accidental damage, cosmetic wear such as patina, scratches or darkened brass, damage from
              unauthorised repair or modification, and normal consumable wear. Proof of purchase from Runekrest is
              required.
            </p>

            <SubHeading>Making a claim</SubHeading>
            <p className="text-sm leading-relaxed text-muted">
              Send your order reference, a description of the fault and clear photographs through the contact page.
              We will repair the item, replace it with an equivalent piece where available, or refund the purchase
              price if neither is possible. Out-of-warranty servicing and spare parts are available at cost. Ask
              the studio any time.
            </p>
          </section>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-24 border-t border-ink py-12">
            <SectionHeading title="Questions" />
            <div className="border-t border-rule">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q} className="group border-b border-rule">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold text-ink transition-colors duration-150 hover:text-accent [&::-webkit-details-marker]:hidden">
                    <span>{item.q}</span>
                    <span aria-hidden="true" className="shrink-0 text-lg font-normal text-muted">
                      +
                    </span>
                  </summary>
                  <p className="pb-5 pr-8 text-sm leading-relaxed text-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* Terms */}
          <section id="terms" className="scroll-mt-24 border-t border-ink py-12">
            <SectionHeading title="Terms" />
            <div className="space-y-5 text-sm leading-relaxed text-muted md:text-base">
              <p>
                All prices are shown in US dollars (USD) and exclude sales tax and delivery unless stated otherwise.
                Estimated tax is calculated at checkout; the final amount is confirmed before payment. We reserve
                the right to correct pricing errors and to cancel orders placed at an obviously incorrect price, with
                a full refund.
              </p>
              <p>
                Your order is an offer to buy. Acceptance occurs only when the order is confirmed and a receipt is
                issued. Until then, stock is not reserved and an item may sell out while an order is pending. Limited
                runs are capped at the quantity stated on the product page, and we may limit quantities per customer.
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
              <div className="mt-7 border-l-2 border-accent bg-paper-2 px-4 py-3.5">
                <p className="text-sm leading-relaxed text-muted">
                  <span className="font-semibold text-ink">Demo notice.</span> Checkout currently runs in demo mode.
                  Orders placed here are demonstrations only, are not binding, and are stored solely in this browser.
                </p>
              </div>
            ) : null}
          </section>

          {/* Privacy */}
          <section id="privacy" className="scroll-mt-24 border-t border-ink py-12">
            <SectionHeading title="Privacy" />
            <div className="space-y-5 text-sm leading-relaxed text-muted md:text-base">
              <p>
                We collect only what an order needs: your name, email address, optional phone number and shipping
                address, plus the contents of any message you send through the contact form. We use it to fulfil
                orders and provide support. We do not run a mailing list from this site.
              </p>
              <p>
                Payment card details are never entered on or transmitted through Runekrest servers. When hosted
                checkout is active, payment is processed by our payment partner on their own secure page; we receive
                only a confirmation reference and the last digits and brand of the card for your receipt.
              </p>
              <p>
                {IS_MOCK_CHECKOUT
                  ? 'In this demo build, your cart, applied promo code and order receipts are stored only in this browser’s localStorage. Nothing is sent to a server. Clearing site data removes them permanently.'
                  : 'Your cart is kept in this browser’s localStorage so it survives a refresh. Contact messages are transmitted to our backend for handling.'}
              </p>
              <p>
                We do not sell personal data. To request a copy of the data we hold about you, or to ask us to erase
                it, contact the studio.
              </p>
            </div>
          </section>

          {/* Closing CTA */}
          <section className="border-t border-ink pt-10">
            <h2 className="font-display text-3xl font-medium leading-tight text-ink md:text-4xl">Still need help?</h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
              Order questions, sizing advice, warranty claims or press enquiries? Send us a message and we’ll reply
              within two business days.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/contact" className="btn-primary">
                Contact the studio
              </Link>
              <Link to="/shop" className="btn-ghost">
                Browse the collection
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
