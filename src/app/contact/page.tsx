import type { Metadata } from 'next';
import RegistryForm from '@/components/RegistryForm';

export const metadata: Metadata = {
  title: 'Contact — COLDVICE | Stay Cold. Stand Apart.',
  description:
    'Contact COLDVICE at inqkofficial@gmail.com, or join the private drop registry for first-drop notifications.',
};

export default function ContactPage() {
  return (
    <main>
      <section>
        <div className="kicker">COLDVICE // CONTACT</div>
        <h2
          style={{
            fontFamily: 'var(--font-syne), Syne, sans-serif',
            fontWeight: 800,
            fontSize: 'clamp(30px, 5vw, 52px)',
            margin: '16px 0 20px',
            lineHeight: 1.05,
          }}
        >
          Talk to the atelier
        </h2>
        <p style={{ color: 'var(--mut)', lineHeight: 1.75, maxWidth: '62ch' }}>
          Questions about the first drop, sizing, or your registry signup — email
          us and we will get back to you.
        </p>
        <p style={{ marginTop: 20, fontSize: 18 }}>
          <a href="mailto:inqkofficial@gmail.com" style={{ color: 'var(--frost)' }}>
            inqkofficial@gmail.com
          </a>
        </p>
        <p style={{ color: 'var(--mut)', marginTop: 14, lineHeight: 1.7 }}>
          Instagram:{' '}
          <a
            href="https://instagram.com/coldvice_clo"
            target="_blank"
            rel="noopener"
            style={{ color: 'var(--txt)' }}
          >
            @coldvice_clo
          </a>
        </p>

        <div className="registry" style={{ marginTop: 44 }}>
          <div className="kicker" style={{ justifyContent: 'center' }}>
            PRIVATE DROP REGISTRY
          </div>
          <h2 style={{ marginTop: 14 }}>Receive priority notifications</h2>
          <p>
            Checkout is paused while the first drop is prepared. Join the registry
            and you hear first when it opens.
          </p>
          <RegistryForm />
        </div>
      </section>
    </main>
  );
}
