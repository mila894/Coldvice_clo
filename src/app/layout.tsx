import type { Metadata } from 'next';
import { JetBrains_Mono, Space_Grotesk, Syne } from 'next/font/google';
import Link from 'next/link';
import { getStore } from '@/lib/db';
import CartCount from '@/components/CartCount';
import SignupPopup from '@/components/SignupPopup';
import './globals.css';

// Self-hosted at build time by next/font: no external font requests,
// font-display swap, and no layout shift while fonts load.
const syne = Syne({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-syne', display: 'swap' });
const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700'], variable: '--font-grotesk', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  title: 'COLDVICE — THE UNDERGROUND | Premium Streetwear, EST. 2026',
  description:
    'COLDVICE — THE UNDERGROUND. Premium streetwear from the United Kingdom, EST. 2026. Built different. Made to stand apart. Drop 1 dropping soon.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://coldvice.vercel.app'),
  openGraph: {
    title: 'COLDVICE — Stay Cold. Stand Apart.',
    description:
      'Premium UK contemporary streetwear. Architectural silhouettes, dark luxury minimalism, heavyweight fabrics.',
    type: 'website',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await getStore();
  const settings = await store.getSettings();

  return (
    <html lang="en" className={`dark ${syne.variable} ${grotesk.variable} ${mono.variable}`}>
      <body>
        <div className="topbar">
          {settings.prelaunch
            ? 'PRE-LAUNCH REGISTRY // STAY COLD. STAND APART.'
            : 'OPEN NOW // STAY COLD. STAND APART.'}
          &nbsp;·&nbsp; <b>UNITED KINGDOM · EST. 2026</b>
        </div>
        <header className="site">
          <div className="nav">
            <Link className="logo" href="/">
              COLD<span>VICE</span>
            </Link>
            <nav className="navlinks">
              <Link href="/shop">SHOP</Link>
              <Link href="/#looks">EDITORIAL</Link>
              <Link href="/about">ABOUT</Link>
              <Link href="/contact">CONTACT</Link>
            </nav>
            <CartCount />
          </div>
          {/* Section bar: always visible (incl. mobile, where navlinks
              hide) so Hoodies/Denims/Pants/Rhinestone/Embroidery/Tees
              are one tap from every page. */}
          <nav className="sectionbar" aria-label="Outfit sections">
            <Link href="/shop">ALL</Link>
            <Link href="/shop?category=Hoodies">HOODIES</Link>
            <Link href="/shop?category=Denims">DENIMS</Link>
            <Link href="/shop?category=Pants">PANTS</Link>
            <Link href="/shop?category=Rhinestone">RHINESTONE</Link>
            <Link href="/shop?category=Embroidery">EMBROIDERY</Link>
            <Link href="/shop?category=Tees">TEES</Link>
          </nav>
        </header>

        {children}

        <footer className="site" id="contact">
          <div className="foot">
            <div>
              <div className="logo" style={{ marginBottom: 14 }}>
                COLD<span>VICE</span>
              </div>
              <p>
                Premium UK contemporary fashion and streetwear label built on dark
                luxury, precision architectural silhouettes, and uncompromising
                individuality.
              </p>
              <p style={{ marginTop: 14 }}>
                Territory: United Kingdom
                <br />
                <a href="mailto:inqkofficial@gmail.com">inqkofficial@gmail.com</a>
              </p>
            </div>
            <div>
              <h4>COLLECTIONS</h4>
              <Link href="/shop">All Garments</Link>
              <Link href="/shop?category=Hoodies">Hoodies</Link>
              <Link href="/shop?category=Denims">Denims</Link>
              <Link href="/shop?category=Pants">Pants</Link>
              <Link href="/shop?category=Rhinestone">Rhinestone</Link>
              <Link href="/shop?category=Embroidery">Embroidery</Link>
              <Link href="/shop?category=Tees">Tees</Link>
            </div>
            <div>
              <h4>CLIENT CARE</h4>
              <Link href="/about">Fit &amp; Sizing Guide</Link>
              <Link href="/contact">Shipping &amp; Returns</Link>
              <a href="mailto:inqkofficial@gmail.com">Email Us</a>
            </div>
            <div>
              <h4>CHANNELS</h4>
              <a href="https://instagram.com/coldvice_clo" target="_blank" rel="noopener">
                Instagram
              </a>
              <a href="https://tiktok.com/@coldvice" target="_blank" rel="noopener">
                TikTok
              </a>
              <a href="https://x.com/coldvice" target="_blank" rel="noopener">
                X / Twitter
              </a>
            </div>
          </div>
          <div className="copy">
            <span>© 2026 COLDVICE. ALL RIGHTS RESERVED.</span>
            <span>STAY COLD. STAND APART.</span>
          </div>
        </footer>
        {settings.prelaunch && (
          <p className="note">
            COLDVICE IS CURRENTLY OPERATING IN PRE-LAUNCH MODE. COMMERCIAL CHECKOUT
            IS PAUSED WHILE THE FIRST DROP IS PREPARED.
          </p>
        )}
        <SignupPopup popup={settings.popup} />
      </body>
    </html>
  );
}
