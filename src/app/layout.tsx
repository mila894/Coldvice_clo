import type { Metadata } from 'next';
import Link from 'next/link';
import { getStore, storeBackend } from '@/lib/db';
import CartCount from '@/components/CartCount';
import SignupPopup from '@/components/SignupPopup';
import './globals.css';

export const metadata: Metadata = {
  title: 'COLDVICE — Stay Cold. Stand Apart. | Premium UK Contemporary Streetwear',
  description:
    'Official COLDVICE store. Premium UK contemporary streetwear and luxury fashion. Architectural silhouettes, dark luxury minimalism, and heavyweight organic fabrics.',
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
  const backend = storeBackend();

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;600;700&family=Syne:wght@600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="topbar">
          {settings.prelaunch
            ? 'PRE-LAUNCH REGISTRY // STAY COLD. STAND APART.'
            : 'OPEN NOW // STAY COLD. STAND APART.'}
          &nbsp;·&nbsp; <b>COMPLIMENTARY UK EXPRESS SHIPPING OVER £{settings.freeShippingThreshold}</b>
        </div>
        <header className="site">
          <div className="nav">
            <Link className="logo" href="/">
              COLD<span>VICE</span>
            </Link>
            <nav className="navlinks">
              <Link href="/#vault">SHOP</Link>
              <Link href="/#looks">EDITORIAL</Link>
              <Link href="/#philosophy">ABOUT</Link>
              <Link href="#contact">CONTACT</Link>
            </nav>
            <CartCount />
          </div>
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
                <a href="mailto:concierge@coldvice.com">concierge@coldvice.com</a>
              </p>
            </div>
            <div>
              <h4>COLLECTIONS</h4>
              <Link href="/#vault">All Garments</Link>
              <Link href="/#vault">T-Shirts</Link>
              <Link href="/#vault">Hoodies</Link>
              <Link href="/#vault">Outerwear</Link>
            </div>
            <div>
              <h4>CLIENT CARE</h4>
              <Link href="/#philosophy">Fit &amp; Sizing Guide</Link>
              <Link href="/#philosophy">Shipping &amp; Returns</Link>
              <a href="mailto:concierge@coldvice.com">Contact Concierge</a>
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
        {backend === 'file' && (
          <p className="note" style={{ color: 'var(--amber)' }}>
            DEV MODE — LOCAL FILE DATABASE (SET POSTGRES_URL FOR PRODUCTION)
          </p>
        )}
        <SignupPopup popup={settings.popup} />
      </body>
    </html>
  );
}
