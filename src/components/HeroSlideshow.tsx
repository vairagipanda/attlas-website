import { useEffect, useState } from "react";

const SLIDES = [
  "/images/services/highway-bridge.jpg",
  "/images/services/geotechnical-work.jpeg",
  "/images/services/water-body.jpg",
  "/images/gallery/highway/rail-project.jpeg",
  "/images/services/building-industrial.jpg",
  "/images/gallery/highway/total-station-joka-taratala.jpeg",
  "/images/services/urban-recreational.jpeg",
];

export default function HeroSlideshow() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 4500);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="hero-slides" aria-hidden="true">
      {SLIDES.map((src, i) => (
        <div key={src} className={`hero-slide ${i === idx ? "on" : ""}`} style={{ backgroundImage: `url(${src})` }} />
      ))}
      <div className="hero-shade" />
    </div>
  );
}
