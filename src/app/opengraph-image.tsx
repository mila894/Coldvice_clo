import { ImageResponse } from 'next/og';

// Brand-only social preview image — typography, no photos.
export const alt = 'COLDVICE — Stay Cold. Stand Apart.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#060608',
          color: '#f2f3f5',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 110, fontWeight: 900, letterSpacing: 12 }}>
          COLD<span style={{ color: '#00e5ff' }}>VICE</span>
        </div>
        <div style={{ fontSize: 26, letterSpacing: 10, color: '#9aa0a8', marginTop: 24 }}>
          STAY COLD. STAND APART.
        </div>
        <div style={{ fontSize: 20, letterSpacing: 6, color: '#00e5ff', marginTop: 16 }}>
          EST. 2026 — UNITED KINGDOM
        </div>
      </div>
    ),
    { ...size },
  );
}
