import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About — COLDVICE | Stay Cold. Stand Apart.',
  description:
    'COLDVICE, EST. 2026, Glasgow. Premium UK contemporary streetwear built on dark luxury minimalism and architectural silhouettes.',
};

export default function AboutPage() {
  return (
    <main>
      <section>
        <div className="kicker">COLDVICE // EST. 2026 — GLASGOW</div>
        <h2
          style={{
            fontFamily: 'var(--font-syne), Syne, sans-serif',
            fontWeight: 800,
            fontSize: 'clamp(30px, 5vw, 52px)',
            margin: '16px 0 20px',
            lineHeight: 1.05,
          }}
        >
          Stay cold.
          <br />
          Stand apart.
        </h2>
        <p style={{ color: 'var(--mut)', lineHeight: 1.75, maxWidth: '68ch' }}>
          COLDVICE is a Glasgow streetwear label established in 2026. It is a
          study in reduction: precise cuts, heavyweight fabric, and a silhouette
          that holds its own. Nothing extra. Nothing accidental.
        </p>
        <blockquote style={{ marginTop: 28 }}>
          “Beauty can survive destruction. A fallen masterpiece can become{' '}
          <span>something greater.</span>”
        </blockquote>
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
        <div className="cta-row">
          <Link className="btn" href="/shop">
            SHOP THE DROP
          </Link>
          <Link className="btn ghost" href="/contact">
            CONTACT
          </Link>
        </div>
      </section>
    </main>
  );
}
