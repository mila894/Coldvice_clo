// COLDVICE storefront home — reads live from the ONE shared product database.
// Products are only shown when published and visible; stock 0 = OUT OF STOCK.
// Dynamic on every request so an admin publish shows instantly, no redeploy.

import Link from 'next/link';
import { getStore } from '@/lib/db';
import { isVisibleOnStorefront } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import RegistryForm from '@/components/RegistryForm';

export const dynamic = 'force-dynamic';

const LOOKS = [
  { n: 'LOOK 01', title: 'SUB-ZERO SYNDICATE', sub: 'CAMPAIGN DIVISION 01' },
  { n: 'LOOK 02', title: 'ARCTIC EXPEDITION', sub: 'HIGH-ALTITUDE TRANSIT' },
  { n: 'LOOK 03', title: 'OBSIDIAN URBAN', sub: 'MIDNIGHT TRANSIT' },
];

export default async function Home() {
  const store = await getStore();
  const settings = await store.getSettings();
  const all = await store.listProducts();
  const visible = all.filter((p) =>
    isVisibleOnStorefront(p, settings.lowStockThreshold),
  );

  return (
    <main>
      <div className="hero">
        <div>
          <div className="kicker rise rise-1">
            {settings.prelaunch
              ? 'COLDVICE ATELIER // PRE-LAUNCH REGISTRY'
              : 'COLDVICE ATELIER // DROP 004 — LIVE NOW'}
          </div>
          <h1 className="rise rise-2">
            STAY COLD.
            <br />
            <em>STAND APART.</em>
          </h1>
          <p className="lede rise rise-3">
            Premium UK contemporary streetwear and dark luxury menswear.
            Architectural silhouettes, heavy-gauge fabrics, and uncompromising
            minimalist cuts.{' '}
            <b>
              Beauty can survive destruction. A fallen masterpiece can become
              something greater.
            </b>
          </p>
          <div className="cta-row rise rise-4">
            <Link className="btn" href="#vault">
              SHOP COLLECTION
            </Link>
            <Link className="btn ghost" href="#looks">
              EDITORIAL LOOKBOOK
            </Link>
          </div>
          <p
            className="mono"
            style={{ marginTop: 26, fontSize: 12, letterSpacing: '.18em', color: 'var(--dim)' }}
          >
            {settings.prelaunch
              ? 'OFFICIAL ATELIER DROP IN PREPARATION · CHECKOUT PAUSED UNTIL LAUNCH'
              : 'DROP 004 IS LIVE · CHECKOUT OPEN'}
          </p>
        </div>
        <div className="hero-panel rise rise-3">
          <div className="big">
            COLD<span>VICE</span>
          </div>
          <p>EST. 2026 — UNITED KINGDOM</p>
          <p>ARCHITECTURAL HEAVYWEIGHT JERSEY</p>
        </div>
      </div>

      <div className="marquee">
        <span>
          COLDVICE — EST. 2026 &nbsp;·&nbsp; COLD IS THE CODE &nbsp;·&nbsp; STAY
          COLD. STAND APART. &nbsp;·&nbsp; ARCHITECTURAL HEAVYWEIGHT JERSEY
          &nbsp;·&nbsp;{' '}
          <b>
            PROMO CODE: {settings.promoCode} (-{settings.promoDiscount}%)
          </b>{' '}
          &nbsp;·&nbsp; COMPLIMENTARY UK EXPRESS SHIPPING OVER £
          {settings.freeShippingThreshold} &nbsp;·&nbsp; COLDVICE — EST. 2026
          &nbsp;·&nbsp; COLD IS THE CODE &nbsp;·&nbsp; STAY COLD. STAND APART.
          &nbsp;·&nbsp; ARCHITECTURAL HEAVYWEIGHT JERSEY &nbsp;·&nbsp;{' '}
          <b>
            PROMO CODE: {settings.promoCode} (-{settings.promoDiscount}%)
          </b>{' '}
          &nbsp;·&nbsp; COMPLIMENTARY UK EXPRESS SHIPPING OVER £
          {settings.freeShippingThreshold} &nbsp;·&nbsp;
        </span>
      </div>

      <section id="vault">
        <div className="sec-head">
          <div>
            <div className="kicker">ACTIVE ARCHIVE // CURRENT RELEASE</div>
            <h2 style={{ marginTop: 12 }}>The Apparel Vault</h2>
          </div>
          <p>
            Heavyweight fabrics, architectural cuts, nothing extra. Checkout opens
            at launch — join the registry and you hear first.
          </p>
        </div>
        {visible.length === 0 ? (
          <div className="panel">
            <p style={{ color: 'var(--mut)', lineHeight: 1.7 }}>
              The vault is empty right now — nothing published yet. Join the
              registry below and you will hear first when the drop opens.
            </p>
          </div>
        ) : (
          <div className="grid">
            {visible.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                lowStockThreshold={settings.lowStockThreshold}
                prelaunch={settings.prelaunch}
                eager={i < 3}
              />
            ))}
          </div>
        )}
        <div className="promo">
          <p>
            LAUNCH OFFER — TAKE {settings.promoDiscount}% OFF YOUR FIRST ORDER.
            JOIN THE INNER CIRCLE TO CLAIM YOUR CODE.
          </p>
          <code>{settings.promoCode}</code>
          <p style={{ margin: '12px 0 0', fontSize: 12 }}>
            Complimentary UK express shipping over £{settings.freeShippingThreshold}.
          </p>
        </div>
      </section>

      <section id="looks">
        <div className="sec-head">
          <div>
            <div className="kicker">OBJECT STUDY // STRUCTURE / WEIGHT / MOVEMENT</div>
            <h2 style={{ marginTop: 12 }}>Objects for a Colder Future</h2>
          </div>
          <p>
            Editorial looks from the COLDVICE archive — sub-zero syndicate, arctic
            expedition, obsidian urban.
          </p>
        </div>
        <div className="looks">
          {LOOKS.map((look) => (
            <div className="look" key={look.n}>
              <div className="n">{look.n}</div>
              <b>{look.title}</b>
              <span>{look.sub}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="philosophy">
        <div className="kicker">BRAND PHILOSOPHY // COLD IS THE CODE</div>
        <blockquote style={{ marginTop: 20 }}>
          “Beauty can survive destruction. A fallen masterpiece can become{' '}
          <span>something greater.</span>”
        </blockquote>
        <p style={{ color: 'var(--mut)', marginTop: 18, maxWidth: '70ch', lineHeight: 1.7 }}>
          COLDVICE is a study in reduction: precise cuts, technical weight, and a
          silhouette that holds its own. Nothing extra. Nothing accidental.
        </p>
        <div className="pillars">
          <div className="pillar">
            <div className="n">PILLAR 01</div>
            <h3>Architectural Silhouette</h3>
            <p>
              Every cut is engineered for enduring geometry. Dropped shoulders,
              boxy proportions, and clean structural lines.
            </p>
          </div>
          <div className="pillar">
            <div className="n">PILLAR 02</div>
            <h3>Dark Luxury Minimalism</h3>
            <p>
              Rooted in obsidian, charcoal, brushed silver, and restrained white.
              Tactile fabric density replaces loud branding.
            </p>
          </div>
          <div className="pillar">
            <div className="n">PILLAR 03</div>
            <h3>Stand Apart</h3>
            <p>
              Independent UK contemporary menswear crafted for individuality
              without compromise.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="registry">
          <div className="kicker" style={{ justifyContent: 'center' }}>
            PRIVATE DROP REGISTRY
          </div>
          <h2 style={{ marginTop: 14 }}>Receive priority notifications</h2>
          <p>
            Upcoming COLDVICE collections, lookbook archives, and official dispatch
            announcements — straight to your inbox, first.
          </p>
          <RegistryForm />
        </div>
      </section>
    </main>
  );
}
