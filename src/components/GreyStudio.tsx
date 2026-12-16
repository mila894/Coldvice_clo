// Grey studio lookbook — trio, separate models, one outfit 4 poses/sides.
// Exact Milan model, ice chain + watch, belt, baggy pants, black Tn trainers.
// Tees first: premium jackets/hoodies reveal later.
const SLIDES = [
  ['trio-seated', 'TRIO — SEATED'],
  ['trio-standing', 'TRIO — STANDING'],
  ['trio-back', 'TRIO — BACK'],
  ['trio-close', 'TRIO — CLOSE'],
  ['separate-black', 'SEPARATE — BLACK TEE'],
  ['separate-white', 'SEPARATE — WHITE TEE'],
  ['separate-crossed', 'SEPARATE — CROSSED ARMS'],
  ['pose-front', 'ONE OUTFIT — FRONT'],
  ['pose-side', 'ONE OUTFIT — SIDE'],
  ['pose-back', 'ONE OUTFIT — BACK'],
  ['pose-seated', 'ONE OUTFIT — SEATED'],
] as const;

export default function GreyStudio() {
  return (
    <section id="grey-studio" className="grey-studio">
      <div className="sec-head">
        <div>
          <div className="kicker">GREY STUDIO // TEES FIRST</div>
          <h2 style={{ marginTop: 12 }}>The Lookbook</h2>
        </div>
        <p>
          Trio, separate and one outfit in four poses — ice chain and watch,
          belt, baggy pants, black Tn trainers. Premium streetwear,
          dropping soon. Swipe →
        </p>
      </div>
      <div className="grey-track" aria-label="Grey studio lookbook carousel">
        {SLIDES.map(([name, label]) => (
          <figure key={name} className="grey-slide">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/grey/${name}`} alt={`COLDVICE grey studio — ${label.toLowerCase()}`} loading="lazy" />
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
