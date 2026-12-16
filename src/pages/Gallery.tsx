import { useState } from "react";
import galleryJson from "../content/gallery.json";
import { useContent } from "../lib/content";
import Reveal from "../components/Reveal";

type Photo = { src: string; caption: string };

export default function Gallery() {
  const gallery = useContent("gallery", galleryJson);
  const [lightbox, setLightbox] = useState<Photo | null>(null);

  return (
    <>
      <header className="page-hero" style={{ background: "linear-gradient(120deg, #063d23, #0c5a34 60%, #127a46)" }}>
        <div className="hero-photo" style={{ backgroundImage: "url(/images/services/water-body.jpg)" }} aria-hidden="true" />
        <h1>Project gallery.</h1>
        <p>
          Field moments from bore holes to bridges — a visual record of our geotechnical investigations, in-situ
          testing and survey works across India.
        </p>
      </header>

      {gallery.sections.map((sec) => (
        <section className="section container" key={sec.id}>
          <Reveal>
            <span className="chip" style={{ background: `${sec.color}1A`, color: sec.color }}>{sec.photos.length} photos</span>
            <h2 className="section-title">{sec.title}</h2>
          </Reveal>
          <div className="gallery-grid">
            {sec.photos.map((p) => (
              <figure className="g-item" key={p.src} onClick={() => setLightbox(p)}>
                <img src={p.src} alt={p.caption} loading="lazy" />
                <figcaption>{p.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}

      {lightbox && (
        <div className="lightbox" role="dialog" aria-label={lightbox.caption} onClick={() => setLightbox(null)}>
          <img src={lightbox.src} alt={lightbox.caption} />
          <p>{lightbox.caption}</p>
        </div>
      )}
    </>
  );
}
