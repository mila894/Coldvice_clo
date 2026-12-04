# COLDVICE — One Website. One Admin. One Database.

A Next.js (App Router) storefront + admin (**COLDVICE HQ**) sharing **one product
database**. Publish in the admin and the live storefront updates instantly — no
redeploy, no code edits.

> **Status: scaffold complete, not deployed.** The GitHub repo
> `mila894/Coldvice_clo` exists (created 4 Dec 2026). Vercel team access for
> `milan-personal2002` is still pending — the owner went to grant it, did not
> find a Muse integration listed in Vercel, and submitted a request for it
> instead. Until access lands, nothing can be deployed to
> `coldvice.vercel.app` (deploys return 403). No Vercel project was created
> and nothing was deployed.

## What is built

- **Storefront** (`/`): hero, apparel vault from the database, promo, editorial
  looks, philosophy, pre-launch registry — same dark black/silver branding as
  the old site (Syne / Space Grotesk / JetBrains Mono, COLD20, free UK express
  shipping over £150).
- **Product pages** (`/products/[slug]`): real URLs, JSON-LD structured data,
  social previews, share links (WhatsApp / X / Facebook), OUT OF STOCK when
  stock is 0, out-of-stock sizes disabled.
- **Signup popup**: black-and-silver, `GET 20% OFF` / `Join the COLDVICE inner
  circle`, email + consent checkbox, automatic unique discount code, duplicate
  signup prevention, frequency + enable/disable controls in Settings.
- **Checkout** (`/checkout`): bag, discount-code validation, totals. **No
  payment provider is wired up** — payment (Stripe or another provider) is a
  later step, with the owner's approval. Orders are recorded as
  `awaiting-payment` and stock is reserved server-side.
- **Admin — COLDVICE HQ** (`/admin`): Dashboard (products, published, drafts,
  inventory, low/out of stock, upcoming drops, recent changes), Products,
  Inventory (adjustments + history, never below zero), Publishing (draft /
  publish / unpublish / schedule drops), Suppliers with Alibaba Import (manual
  import, landed-cost estimate, drafts only, never claimed as COLDVICE-branded),
  Marketing (subscribers, discount codes, Instagram campaign links + UTM
  builder), Settings (store, popup, Instagram, security, image management).
  Mobile-friendly — designed to be run from an iPhone.
- **One database model**: products (name, description, price, compare-at,
  category, per-size stock, images, status: Draft / Dropping Soon / In Stock /
  Low Stock / Out of Stock / Archived, scheduled publish date), inventory
  events, orders, subscribers, discount codes, suppliers, settings.
- **Data layer**: Vercel Postgres (free tier) when `POSTGRES_URL` is set;
  local JSON files in `./data` when it is not (development only — on Vercel
  the filesystem is ephemeral).
- **Security**: server-side admin auth (JWT in httpOnly cookie, bcrypt password
  hash, env vars only — nothing in code or in the browser), route guard +
  per-action session checks, rate-limited login/signup, server-side validation
  everywhere (no negative stock, no overselling — Postgres uses transactions
  with `SELECT ... FOR UPDATE`).
- **SEO**: sitemap, robots, per-product metadata + JSON-LD, brand-only OG
  image (typography, no photos).
- **Images**: product photos come only from admin uploads. No Unsplash, no
  stock, no model and no AI images anywhere. Products without photos show a
  branded "PHOTO COMING SOON" tile.

## Setup — exact steps

### 1. Push this code to GitHub (repo already exists)

```bash
git init
git add .
git commit -m "COLDVICE one-app foundation: storefront + HQ admin, shared database"
git branch -M main
git remote add origin https://github.com/mila894/Coldvice_clo.git
git push -u origin main
```

(Or push with the GitHub connector's `push-files` from the workspace.)

### 2. Get Vercel team access (owner action — in progress, blocks deployment)

The owner has submitted a request in Vercel after not finding the Muse
integration listed for the `milan-personal2002` team (the team that owns
`coldvice.vercel.app`). Until access is granted, every deploy to that project
returns 403. Do **not** create a new Vercel project — the existing one is the
target. Note: the Vercel connector here has no `authorize_team_access` tool,
and a fresh authorization link needs a disconnect first.

### 3. Import the project in Vercel

Vercel → Add New → Project → import `mila894/Coldvice_clo` (under the
`milan-personal2002` team once access is granted). Framework: Next.js.
Deploy the preview first; check it; only then promote to production.

### 4. Create the free database

Vercel dashboard → Storage → Create → Postgres → **Hobby (free)** tier →
attach it to this project. Vercel adds `POSTGRES_URL` (and related vars) to
the project automatically. Tables are created automatically on first use
(same DDL as `src/lib/schema.sql`).

### 5. Set environment variables (Vercel → Settings → Environment Variables)

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://coldvice.vercel.app` |
| `POSTGRES_URL` | Added automatically with the Postgres database |
| `ADMIN_EMAIL` | The owner's sign-in email |
| `ADMIN_PASSWORD_HASH` | bcrypt hash — generate with `npm run hash-password -- 'YourStrongPasswordHere'` (10+ chars) |
| `ADMIN_SESSION_SECRET` | Random 32+ chars — `openssl rand -base64 32` |

Also create `.env.local` locally from `.env.example` for development.

> **⚠️ bcrypt hash + `$` escaping (local `.env.local` only):** a bcrypt hash
> starts with `$2b$12$...`. Next.js's `.env` loader treats `$...` as a
> variable reference and silently mangles the hash when it reads `.env.local`
> — login then always fails with "Wrong email or password" even though the
> password is right. In `.env.local` you **must escape every `$` as `\$`**,
> e.g. `ADMIN_PASSWORD_HASH=\$2b\$12\$...`. Quoting the value (`'...'` or
> `"..."`) does **not** protect it. The `hash-password` script prints the
> escaped form for `.env.local` and the raw form for Vercel. (In Vercel's
> dashboard, paste the hash as-is — no expansion happens there, no escaping
> needed.)

### 6. First sign-in

Open `https://coldvice.vercel.app/admin/login` and sign in with
`ADMIN_EMAIL` + the password you hashed. The admin is at `/admin`.

### 7. First tasks in the admin

1. **Settings**: check the pre-launch switch, free-shipping threshold (£150),
   low-stock threshold, popup settings.
2. **Products**: the three real products are seeded as **Dropping Soon**
   (Cryo-Subzero Hoodie £180, Essential Tee £65, Obsidian Tee £75). Upload
   real product photos — the premium black tee renders are the candidates —
   and set each product live when ready.
3. **Marketing**: the signup popup issues unique 20% codes automatically.
4. **Settings → Image management**: uploads live in `/public/uploads`
   (local dev). **Production note:** on Vercel the filesystem is ephemeral,
   so uploaded images will not persist across deploys. The planned fix is
   Vercel Blob (free tier) — not provisioned yet; a later step, no paid plan.

## Known limitations / later steps (need owner approval)

- **Payment**: not wired up. Stripe (or another provider) is a later step.
- **concierge@coldvice.com**: listed in the footer, but the mailbox does not
  exist yet (a test email bounced 2 Dec 2026). Create the mailbox before
  customers use it.
- **Images on Vercel**: move uploads to Vercel Blob (free tier) — see above.
- **Instagram**: bio link + story highlights are manual (Instagram has no
  popup API). Product pages have shareable URLs + previews.
- **Alibaba import**: manual only — there is no official free Alibaba product
  API. The importer reads a public page title when Alibaba allows it (usually
  blocked) and otherwise relies on manual entry. Never bypasses Alibaba auth.
- **Admin roles**: one owner account today (`role: owner`). Extra staff roles
  can be added later.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in ADMIN_* (POSTGRES_URL optional)
npm run dev                  # http://localhost:3000
npm run build                # production build check
npm start                    # run the production build locally
```

Without `POSTGRES_URL`, data lives in `./data/*.json` (gitignored) and is
seeded with the three real products on first run. Delete `./data` to re-seed.

## Project layout

```
src/
  app/
    page.tsx                 Storefront home (live from the database)
    products/[slug]/page.tsx Product page + JSON-LD
    checkout/page.tsx        Checkout (structure + discount validation)
    admin/login/page.tsx     Admin sign-in
    admin/(protected)/       HQ: dashboard, products, inventory, publishing,
                             suppliers, marketing, settings
    api/signup|orders|       Public APIs (signup, orders, discount validation)
    api/discounts/validate   Discount-code validation
    api/upload/route.ts      Admin image upload
    sitemap.ts robots.ts     SEO
    opengraph-image.tsx      Brand-only social preview
  components/                SignupPopup, ProductCard, AddToBag, CartCount,
                             RegistryForm, CheckoutClient, AdminNav, ProductForm…
  lib/
    types.ts db.ts           One shared model + Store interface
    db-file.ts               Local JSON store (dev only)
    db-postgres.ts           Vercel Postgres store (production)
    schema.sql               Postgres DDL
    auth.ts                  JWT sessions, bcrypt, rate limiting
    actions.ts               Admin server actions (all session-checked)
    seed.ts                  The three real products + default settings
src/proxy.ts                 Route guard for /admin/* (first line of defence)
```
