# Runekrest

**Modern Precision. Ancient Soul.**

An ecommerce storefront for the Runekrest design and engineering studio — a maker of technical artifacts ranging from timepieces, acoustics and electronics to apparel and objects of daily ritual. The visual language (obsidian glass, burnished gold, technical rulers, mono micro-labels) is carried over from the original editorial site and extended with a full purchase flow.

The frontend ships ready for a real backend and a hosted payment provider, but runs completely on its own out of the box: a bundled seed catalog and a simulated payment vault stored in the browser.

---

## Quick start

Requires Node.js 20+ (built and tested on Node 24).

```bash
npm install
npm run dev       # local dev server
npm run build     # production build to dist/ (also emits dist/404.html)
npm run preview   # preview the production build
npm run lint      # ESLint
```

> On Windows PowerShell, if `npm` is blocked by the execution policy, use `npm.cmd run dev` or `cmd /c npm run build`.

No environment variables are needed for local development. Copy `.env.example` to `.env.local` when connecting a backend or tweaking tax.

The site is served from `/Runekrest/` (see `base` in `vite.config.js` and `homepage` in `package.json`). The dev server URL is therefore `http://localhost:5173/Runekrest/`.

---

## Design system (Astryx)

[Meta's Astryx](https://github.com/meta/astryx) is installed alongside the existing Tailwind v4 storefront. The current pages stay Tailwind-based; Astryx is ready for new or migrated surfaces.

- **Packages** — `@astryxdesign/core`, `@astryxdesign/theme-neutral` and `@stylexjs/stylex` (dependencies), plus `@astryxdesign/cli` (dev dependency, also installed globally).
- **Theme** — `npx astryx theme add neutral` generated `src/astryx-themes.js`; `src/main.jsx` wraps the app in `<Theme theme={themes[defaultThemeSlug]} mode="dark">` and the `neutral` theme links are loaded from that module.
- **Styles** — `src/index.css` declares the shared cascade-layer order first, then imports Tailwind, Astryx's reset/component CSS and the neutral theme stylesheet. The document is locked to a dark color scheme to match the storefront.
- **Scope boundary** — the storefront root in `src/App.jsx` carries `data-astryx-theme="runekrest"`. This stops Astryx's theme-level `h1`–`h6`/`p` typography rules from overriding existing inherited Tailwind styles while Astryx tokens and components still work inside. The root also restores the storefront's DM Sans / `16px` base inside the Astryx `Theme` wrapper.
- **Token collision fix** — the app's `error` color tokens and utilities were renamed to `danger` (`--color-danger`, `text-danger`, `bg-danger`, `border-danger`) so they do not collide with Astryx's `--color-error`.
- **Agent guide** — `npx astryx init` wrote the Astryx component/template/token guide into `AGENTS.md` (and `GEMINI.md` references it).

```bash
npx astryx doctor              # verify setup
npx astryx doctor --built dist # verify the production build carries Astryx styles
npx astryx component Button    # read component usage before building
npx astryx build "settings page"
npx astryx theme list
npx astryx theme add gothic    # optional alternative theme (regenerates src/astryx-themes.js)
```

---

## What is implemented

- **Storefront** — Home with featured artifacts, category tiles and About teaser; `Shop` catalog with URL-synced category filter, search and sorting; product detail pages with image gallery, variant selector, stock hints, specs/care/dispatch accordions and related artifacts; locked "upcoming drop" card for the Void Carry Case.
- **Cart** — slide-in acquisition manifest drawer plus a full cart page. Quantities respect variant stock (capped at 10 per line), line items are persisted in `localStorage`, and a progress meter shows how close the order is to complimentary shipping.
- **Promo codes ("rune codes")** — validated through the discount service. Demo codes: `RUNE10` (10% off) and `NORTH50` ($50 off orders of $500+).
- **Checkout** — validated contact + shipping form, Standard / Express delivery selection, promo code entry, order summary, and two payment modes:
  - `mock` (default) — simulated payment vault creates a local order with an authorization overlay; no card details collected, no charge.
  - `hosted` — calls the backend to create a hosted checkout session and redirects the browser to the provider. The return URL `/checkout/return?session_id=…` verifies the session with the backend and opens the receipt.
- **Order confirmation** — receipt page with line items, totals, dispatch coordinates, payment reference and print action. Looked up by order id.
- **Support / Field Manual** — dispatch times and rates, returns protocol, warranty, FAQ, terms and privacy, with deep-linkable sections (`/support#shipping`, `#returns`, `#warranty`, `#faq`, `#terms`, `#privacy`).
- **Editorial pages** — About and Contact are preserved from the original site, with localized imagery and the contact form wired to the contact service.
- **Footer newsletter** — wired to the newsletter service with submitting / success / error states.
- **Accessibility & polish** — skip link, focus-visible rings, labelled controls and dialogs, Escape-to-close drawer and modals, body scroll lock, reduced-motion support, and text alternatives for icon-only buttons.

---

## Routes

| Path | Page |
| --- | --- |
| `/` | Home |
| `/shop` | Catalog (`?category=`, `?q=`, `?sort=featured\|newest\|price-asc\|price-desc`) |
| `/product/:slug` | Product detail |
| `/cart` | Acquisition manifest |
| `/checkout` | Checkout |
| `/checkout/return` | Hosted checkout return / verification (`?session_id=`) |
| `/order/:id` | Order confirmation |
| `/support` | Field manual / support policies |
| `/about` | Studio story |
| `/contact` | Contact terminal |
| `/archives` | Legacy redirect: `?id=watch\|tee\|case` → product page; other params forwarded to `/shop` |
| `*` | Not found |

Because the app uses `BrowserRouter`, a build plugin copies `dist/index.html` to `dist/404.html`. GitHub Pages serves that file for unknown paths, so deep links such as `/Runekrest/product/chronos-rune-watch` work on a hard refresh. On other static hosts, configure the equivalent SPA fallback to `index.html`.

---

## Configuration

All variables are optional; copy `.env.example` to `.env.local`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | _(empty)_ | Base URL of the backend API (no trailing slash). When empty, the bundled seed catalog and local demo vault are used. |
| `VITE_CHECKOUT_PROVIDER` | `mock` when no API URL, otherwise `hosted` | `mock` = simulated vault in the browser; `hosted` = backend-created checkout session + redirect. |
| `VITE_CHECKOUT_PROVIDER_LABEL` | `Simulated Payment Vault` / `Secure Payment Partner` | Human-readable payment partner name shown on cart, checkout, overlay and receipts. |
| `VITE_TAX_RATE` | `0.08` | Estimated tax rate (0–1) used for client-side totals. A real backend must recompute the authoritative total. |

---

## Demo mode behaviour

- **Catalog** — `src/data/products.js` holds the seed categories and products. All money values are integer cents (USD).
- **Shipping** — Standard Courier $18 (complimentary over $250), 4–7 business days; Express Dispatch $36, 1–2 business days.
- **Tax** — estimated at `VITE_TAX_RATE` on the discounted merchandise subtotal.
- **Orders** — mock orders are written to `localStorage` under `runekrest.orders.v1` (max 25 kept) and the receipt is reachable at `/order/:id` in the same browser only.
- **Cart persistence** — `runekrest.cart.v1` stores line snapshots `{ productId, variantId, title, unitPrice, quantity, maxQuantity, … }`, the applied discount and shipping method.
- **Resetting the demo** — clear the keys `runekrest.cart.v1`, `runekrest.orders.v1`, `runekrest.lastOrder.v1` from DevTools → Application → Local Storage, or run `localStorage.clear()` in the console.

---

## Project map

```text
src/
  main.jsx                   React root, Astryx Theme provider (neutral, dark)
  astryx-themes.js           Generated by `npx astryx theme add`
  App.jsx                    Providers, routes, legacy /archives redirect, Astryx scope boundary
  data/products.js           Seed catalog (CATEGORIES, PRODUCTS, UPCOMING_DROPS) + lookup helpers
  lib/
    config.js                Env parsing, STORE settings, storage keys, assetUrl()
    format.js                Money / date formatting
    totals.js                Promo normalization, shipping rules, computeTotals()
    storage.js               Safe localStorage helpers
    api/client.js            fetch wrapper → ApiError (base URL, auth header, timeout)
    services/
      catalog.js             GET /products  | local seed catalog
      discounts.js           POST /discounts/validate | local demo codes
      checkout.js            beginCheckout(), completeHostedCheckout(), payload builder
      mockVault.js           Simulated payment vault (re-prices, validates stock, stores order)
      orders.js              GET /orders/:id | reads local orders
      contact.js             POST /contact, POST /newsletter | simulated locally
  context/
    CatalogContext.jsx       Loads catalog (local or remote), categories, reload()
    CartContext.jsx          Cart state, totals, discount, shipping, drawer state
    ToastContext.jsx         Transient notifications
  components/                Navbar, CartDrawer, ProductCard, UpcomingCard, Field, QuantityStepper,
                             OrderTotals, FreeShippingMeter, PromoCodeForm, Reveal, Footer, Logomark, …
  hooks/                     useLockBodyScroll, useEscapeKey, useDocumentTitle
  pages/                     Home, Shop, Product, Cart, Checkout, CheckoutReturn, OrderConfirmation,
                             Support, About, Contact, NotFound
  index.css                  Cascade layers, Tailwind v4 theme tokens, Astryx CSS imports, glass / gold utilities, animations, textures
public/images/               Localized product, category and editorial imagery
```

### Catalog data shape

`GET /products` must return objects with the same shape as `PRODUCTS` in `src/data/products.js`:

```js
{
  id: 'watch',                       // stable id used in carts and orders
  slug: 'chronos-rune-watch',        // URL slug for /product/:slug
  title: 'Chronos Rune Watch',
  category: 'technology',            // 'technology' | 'apparel' | 'lifestyle'
  eyebrow: 'A-01 // TIMEPIECE',
  badge: 'EDITION_04',
  tagline: 'Limited Edition // 50 Units',
  price: 124000,                     // integer cents (derived from variants if omitted)
  compareAtPrice: null,
  releasedAt: '2026-11-08',
  featured: true,
  featuredRank: 1,
  optionName: 'Strap',               // null for single-variant products
  images: ['/images/product-watch.jpg'],
  description: '…',
  details: '…',
  care: '…',
  specs: [{ label: 'CASE MATERIAL', value: 'GRADE 5 TITANIUM, PVD OBSIDIAN' }],
  variants: [
    { id: 'polymer', label: 'Obsidian Polymer', price: 124000, stock: 7, sku: 'RK-A01-POL' },
    { id: 'leather', label: 'Forged Leather', price: 124000, stock: 5, sku: 'RK-A01-LTH' },
  ],
}
```

- Stock lives on each variant. `price` shown on cards is derived from the lowest variant price.
- Products without options use a single variant with id `default`.
- Announced-but-unreleased drops are modelled locally in `UPCOMING_DROPS` (`locked: true`, not purchasable) and rendered with a "Decryption Required" card. The catalog service currently returns only purchasable `PRODUCTS`; keep locked entries in `UPCOMING_DROPS` or extend the service if you want the backend to drive them.
- Image paths are resolved through `assetUrl()`, so both `/images/...` public paths and absolute `https://` URLs work.

To add a product without a backend, append it to `RAW_PRODUCTS` in `src/data/products.js` with a unique `id`, `slug` and variant ids.

---

## Backend & checkout integration

The frontend talks to the backend exclusively through `src/lib/api/client.js` and the service modules in `src/lib/services/`. Setting `VITE_API_BASE_URL` (and optionally `VITE_CHECKOUT_PROVIDER=hosted`) switches the app over without touching UI components.

- All requests are JSON. Errors should use a non-2xx status with a body like `{ "message": "Human readable reason", "code": "MACHINE_CODE" }`; the client surfaces `message` and attaches `status` / `code` to `ApiError`.
- A bearer token is attached automatically if `runekrest.authToken` exists in `localStorage` (reserved for future account support).
- CORS must allow the storefront origin (and the GitHub Pages origin) with `Content-Type` and `Authorization` headers.

### Endpoint contract

| Method & path | Request | Response |
| --- | --- | --- |
| `GET /products` | — | `Product[]` or `{ products: Product[] }` |
| `POST /discounts/validate` | `{ code }` | Discount or `{ discount }` — `{ code, type: 'percent'\|'fixed', value, minSubtotal, label }` (`value` is percent 0–100 or fixed cents; `minSubtotal` in cents) |
| `POST /checkout/session` | Checkout payload (below) | `{ url, sessionId }` — `url` is the provider's hosted checkout URL; `sessionId` identifies the session |
| `POST /checkout/session/:sessionId/complete` | `{ sessionId }` | `{ order, alreadyFulfilled? }` or the order directly. Must be idempotent. |
| `GET /orders/:id` | — | Order or `{ order }` |
| `POST /contact` | `{ name, email, message }` | `{ ok: true }` |
| `POST /newsletter` | `{ email }` | `{ ok: true }` |

**Checkout payload** (`buildCheckoutPayload` in `src/lib/services/checkout.js`):

```json
{
  "items": [{ "productId": "watch", "variantId": "leather", "quantity": 1 }],
  "customer": { "name": "…", "email": "…", "phone": "…" },
  "shippingAddress": {
    "address1": "…", "address2": "…", "city": "…",
    "region": "…", "postalCode": "…", "country": "Norway"
  },
  "shippingMethodId": "standard",
  "discountCode": "RUNE10"
}
```

**Order shape** (returned by the complete endpoint, `GET /orders/:id`, and stored by the demo vault):

```json
{
  "id": "RK-26-7KQ2M",
  "createdAt": "2026-12-29T12:00:00.000Z",
  "status": "confirmed",
  "simulated": false,
  "items": [
    {
      "productId": "watch", "slug": "chronos-rune-watch", "title": "Chronos Rune Watch",
      "variantId": "leather", "variantLabel": "Forged Leather", "sku": "RK-A01-LTH",
      "image": "/images/product-watch.jpg", "unitPrice": 124000, "quantity": 1, "lineTotal": 124000
    }
  ],
  "amounts": {
    "currency": "USD", "subtotal": 124000, "discount": 12400,
    "shipping": 0, "tax": 8928, "total": 120528
  },
  "promo": { "code": "RUNE10", "label": "10% off merchandise" },
  "customer": { "name": "…", "email": "…", "phone": "…" },
  "shippingAddress": { "address1": "…", "address2": "", "city": "…", "region": "", "postalCode": "…", "country": "Norway" },
  "shippingMethod": { "id": "standard", "name": "Standard Courier", "eta": "4–7 business days", "price": 0 },
  "payment": { "provider": "stripe", "label": "Stripe", "status": "paid", "reference": "pi_…" }
}
```

All amounts are integer cents. `promo` may be `null`.

### Hosted checkout flow (e.g. Stripe Checkout)

1. The customer submits the checkout form. The browser calls `beginCheckout()`, which — in `hosted` mode — `POST`s the payload to `/checkout/session`.
2. **Backend:** re-prices every line from its own product database (never trust client prices), validates stock and any promo code, calculates shipping and tax, then creates a provider checkout session (for Stripe: `checkout.sessions.create` with `mode: 'payment'`, `line_items` from trusted prices, `success_url: https://<store>/Runekrest/checkout/return?session_id={CHECKOUT_SESSION_ID}`, `cancel_url: https://<store>/Runekrest/cart`, and `metadata`/`client_reference_id` pointing at a pending order). Returns `{ url: session.url, sessionId: session.id }`.
3. The browser redirects to `url` (the provider's page). Card details are entered there and never touch Runekrest.
4. After payment the provider redirects back to `/checkout/return?session_id=…`. The page calls `completeHostedCheckout()`, which `POST`s to `/checkout/session/:sessionId/complete`.
5. **Backend:** retrieves the session from the provider, confirms `payment_status === 'paid'` (or equivalent), marks the pending order paid and returns the order. The call must be idempotent — refreshing the return page must return the same order, ideally with `alreadyFulfilled: true`.
6. On success the frontend clears the cart and navigates to `/order/:orderId`, which reads `GET /orders/:id`.
7. Fulfilment (email receipt, inventory decrement, warehouse hand-off) should be driven by the provider's webhook (for Stripe: `checkout.session.completed`) rather than relying on the browser return, which a customer can close early. A webhook handler that finalizes the pending order also lets step 5 succeed even if the customer never returns.

**Security notes**

- Never put provider secret keys (e.g. `sk_live_…`) or webhook signing secrets in Vite env variables — anything prefixed with `VITE_` is bundled into the client. Keep them on the backend only.
- Treat the client-side totals from `computeTotals()` as an estimate for display; the backend and provider are the source of truth for what is charged.
- Validate promo codes, stock and shipping eligibility server-side and re-check them when the order is finalized.
- Webhook handlers must verify the provider's signature and handle duplicate deliveries idempotently (store processed event ids / key orders by session id).
- If the hosted storefront and API live on different origins, configure CORS explicitly; no cookies are required by the current client.

---

## Imagery

All imagery used by the UI lives in `public/images/` and `src/assets/`; no third-party image hosts are contacted at runtime. The catalog currently uses the existing studio artwork for the five purchasable artifacts. Additional product art planned for the collection (including the locked Void Carry Case teaser) was not generated — image generation credits were unavailable — so the Void Carry Case is presented as a text-only "Decryption Required" card until artwork is produced.

---

## Deployment

`npm run build` outputs to `dist/`. The included GitHub Actions workflow (`.github/workflows/deploy.yml`) publishes `dist/` to GitHub Pages for `https://argonite14.github.io/Runekrest/`, and `deploy` via `gh-pages` is available as a manual alternative. The `spaFallback` Vite plugin emits `dist/404.html` so client-side routes resolve on refresh.

If you host under a different path or domain, update `base` in `vite.config.js` (and `homepage` / the workflow if using Pages).
