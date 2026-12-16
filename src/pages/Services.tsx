import servicesData from "../content/services.json";
import { useContent } from "../lib/content";
import Reveal from "../components/Reveal";
import Icon, { iconFor } from "../components/Icon";
import { Link } from "react-router-dom";

export default function Services() {
  const services = useContent("services", servicesData).items;
  return (
    <>
      <header className="page-hero" style={{ background: "linear-gradient(120deg, #063d23, #0c5a34 60%, #127a46)" }}>
        <div className="hero-photo" style={{ backgroundImage: "url(/images/services/site-supervision.jpg)" }} aria-hidden="true" />
        <h1>Services we provide.</h1>
        <p>
          Eight specialised wings of engineering consultancy — investigation, design, DPR, supervision and testing —
          delivered with certified quality.
        </p>
      </header>

      <section className="section container">
        <div className="grid grid-2">
          {services.map((s, i) => {
            const sc = i % 2 === 0 ? "#0c5a34" : "#e8751a";
            return (
            <Reveal key={s.id}>
              <article id={s.id} className="card" style={{ height: "100%" }}>
                <div className="card-img">
                  <img src={s.image} alt={s.title} loading="lazy" />
                  <div className="icon-app" aria-hidden="true"
                    style={{ position: "absolute", left: 18, bottom: -14, background: sc, color: "#fff", marginBottom: 0, border: 0 }}>
                    <Icon name={iconFor(s.emoji)} />
                  </div>
                </div>
                <div className="card-body" style={{ paddingTop: 28 }}>
                  <h3 style={{ color: sc }}>{s.title}</h3>
                  <p>{s.summary}</p>
                  <ul style={{ marginTop: 12 }}>
                    {s.points.map((p) => (
                      <li key={p}>
                        <Icon name="check" style={{ color: sc }} /> {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          );})}
        </div>
        <Reveal>
          <div className="cta-band" style={{ marginTop: 44 }}>
            <h2>Need a service tailored to your project?</h2>
            <p>Tell us about your site, your structure or your scheme — we'll map the right scope of investigation and design.</p>
            <Link to="/contact" className="btn btn-accent">Get a Consultation <Icon name="arrow" className="icon-arrow" /></Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
