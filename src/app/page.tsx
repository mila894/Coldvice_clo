// COLDVICE — THE UNDERGROUND storefront home.
// Reads live from the ONE shared product database; dynamic on every
// request so an admin publish shows instantly, no redeploy.

import Link from 'next/link';
import { getStore } from '@/lib/db';
import { isVisibleOnStorefront } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import { SECTIONS, SECTION_BLURB, inSection } from '@/lib/sections';
import RegistryForm from '@/components/RegistryForm';
import UndergroundHero from '@/components/UndergroundHero';
import GreyStudio from '@/components/GreyStudio';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const store = await getStore();
  const settings = await store.getSettings();
  const all = await store.listProducts();
  const visible = all.filter((p) =>
    isVisibleOnStorefront(p, settings.lowStockThreshold),
  );

  return (
    <main>
      <UndergroundHero prelaunch={settings.prelaunch} />

      <div className="marquee" aria-hidden="true">
        <span>
          COLDVICE — EST. 2026 &nbsp;·&nbsp; THE UNDERGROUND &nbsp;·&nbsp; STAY
          COLD. STAND APART. &nbsp;·&nbsp; MOVE IN SILENCE. LEAVE A SIGNAL.
          &nbsp;·&nbsp; DROP 1 — DROPPING SOON &nbsp;·&nbsp; COLDVICE — EST.
          2026 &nbsp;·&nbsp; THE UNDERGROUND &nbsp;·&nbsp; STAY COLD. STAND
          APART. &nbsp;·&nbsp; MOVE IN SILENCE. LEAVE A SIGNAL. &nbsp;·&nbsp;
          DROP 1 — DROPPING SOON &nbsp;·&nbsp;
        </span>
      </div>

      <section id="manifesto" className="ug-manifesto">
        <div className="kicker">BRAND MANIFESTO</div>
        <h2 className="ug-big">MOVE IN SILENCE.<br /><em>LEAVE A SIGNAL.</em></h2>
        <p>
          COLDVICE is built below the surface — cold, mysterious, powerful.
          Architectural silhouettes, heavyweight fabrics, chrome detail.
          Nothing loud. Nothing accidental. A luxury house in the dark,
          made for the ones who stand apart.
        </p>
      </section>

      <GreyStudio />

      <section id="collection">
        <div className="sec-head">
          <div>
            <div className="kicker">DROP 1 // FIRST RELEASE</div>
            <h2 style={{ marginTop: 12 }}>The Collection</h2>
          </div>
          <p>
            Hoodies, Denims, Pants, Rhinestone, Embroidery and Tees — each
            section separate. Dropping soon — checkout is paused until
            launch. Join the registry and you hear first.
          </p>
        </div>
        {visible.length === 0 ? (
          <div className="panel">
            <p style={{ color: 'var(--mut)', lineHeight: 1.7 }}>
              The collection is being prepared — nothing published yet. Join
              the registry below and you will hear first when the drop opens.
            </p>
          </div>
        ) : (
          SECTIONS.map((section) => {
            const items = visible.filter((product) => inSection(product, section));
            if (items.length === 0) return null;
            return (
              <div key={section} className="home-section">
                <div className="sec-head">
                  <div>
                    <div className="kicker">{section.toUpperCase()} — DROPPING SOON</div>
                    <h3 className="home-section-title">{section}</h3>
                  </div>
                  <p>
                    {SECTION_BLURB[section]}{' '}
                    <Link href={`/shop?category=${encodeURIComponent(section)}`}>
                      View {section} →
                    </Link>
                  </p>
                </div>
                <div className="grid">
                  {items.map((product) => (
                    <ProductCard
                      key={`${section}-${product.id}`}
                      product={product}
                      lowStockThreshold={settings.lowStockThreshold}
                      prelaunch={settings.prelaunch}
                    />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>

      <section id="after-hours" className="ug-campaign">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/underground/campaign" alt="COLDVICE After Hours campaign — concrete architecture under silver light" loading="lazy" />
        <div className="ug-campaign-copy">
          <div className="kicker">AFTER HOURS CAMPAIGN</div>
          <h2 className="ug-big">NO ONE ABOVE.</h2>
          <p>
            Concrete, chrome and cold light. The city after midnight is the
            runway — fearless, unmistakably COLDVICE.
          </p>
          <Link className="btn ghost" href="/shop">VIEW THE DROP</Link>
        </div>
      </section>

      <section id="story">
        <div className="kicker">BRAND STORY // EST. 2026 — UNITED KINGDOM</div>
        <h2 className="ug-big" style={{ marginTop: 18 }}>COLDNESS IS<br /><em>A STATE OF MIND.</em></h2>
        <p style={{ color: 'var(--mut)', marginTop: 18, maxWidth: '70ch', lineHeight: 1.7 }}>
          Founded in the United Kingdom in 2026, COLDVICE is a study in reduction:
          precise cuts, technical weight, and a silhouette that holds its
          own. Beauty can survive destruction — a fallen masterpiece can
          become something greater.
        </p>
        <div className="pillars">
          <div className="pillar">
            <div className="n">PILLAR 01</div>
            <h3>Architectural Silhouette</h3>
            <p>Every cut engineered for enduring geometry — dropped shoulders, boxy proportions, clean structural lines.</p>
          </div>
          <div className="pillar">
            <div className="n">PILLAR 02</div>
            <h3>Dark Luxury Minimalism</h3>
            <p>Obsidian, charcoal and brushed silver. Tactile fabric density replaces loud branding.</p>
          </div>
          <div className="pillar">
            <div className="n">PILLAR 03</div>
            <h3>Stand Apart</h3>
            <p>Independent premium streetwear crafted for individuality without compromise.</p>
          </div>
        </div>
      </section>

      <section>
        <div className="registry">
          <div className="kicker" style={{ justifyContent: 'center' }}>PRIVATE DROP REGISTRY</div>
          <h2 style={{ marginTop: 14 }}>Receive priority notifications</h2>
          <p>Upcoming COLDVICE collections, lookbook archives, and official dispatch announcements — straight to your inbox, first.</p>
          <RegistryForm />
        </div>
      </section>
    </main>
  );
}
