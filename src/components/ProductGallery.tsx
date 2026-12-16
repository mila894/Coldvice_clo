"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from 'react';
import type { ProductImage } from '@/lib/types';

// Locked swipe carousel: front / back / core detail / model front /
// model side / model back (slides that exist; never faked).
export default function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const go = (i: number) => { setActive(i); track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' }); };
  if (!images.length) return <div className="pdp-gallery"><span className="ph"><span className="mark">COLD<span>VICE</span></span><small>PHOTO COMING SOON</small></span></div>;
  const current = images[Math.min(active, images.length - 1)];
  return <div>
    <div className="pdp-gallery-wrap">
      <div className="pdp-gallery" ref={track} onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {images.map((img, i) => <figure key={img.url + i}><img src={img.url} alt={img.alt || `${name} view ${i + 1}`} loading={i === 0 ? 'eager' : 'lazy'} className={img.url.includes('#detail') ? 'zoom-detail' : ''} /></figure>)}
      </div>
      <div className="pdp-slide-label" aria-live="polite">
        {Math.min(active + 1, images.length)} / {images.length}{current?.label ? ` — ${current.label}` : ''}
      </div>
    </div>
    {images.length > 1 && <div className="pdp-thumbs">{images.map((img, i) => <button key={img.url + i} type="button" className={i === active ? 'on' : ''} onClick={() => go(i)} aria-label={img.label ? `View ${i + 1} — ${img.label.toLowerCase()}` : `View ${i + 1}`}><img src={img.url} alt="" /></button>)}</div>}
  </div>;
}
