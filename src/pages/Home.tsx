import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import siteJson from "../content/site.json";
import servicesData from "../content/services.json";
import testimonialsJson from "../content/testimonials.json";
import homeStatsJson from "../content/home_stats.json";
import { useContent } from "../lib/content";
import Reveal from "../components/Reveal";
import ClientMarquee from "../components/ClientMarquee";
import HeroSlideshow from "../components/HeroSlideshow";
import Icon, { iconFor } from "../components/Icon";

const stats = [
  { n: "30+", label: "Years of Expertise" },
  { n: "45+", label: "Major Projects Delivered" },
  { n: "20+", label: "Govt. & Private Clients" },
  { n: "NABL", label: "Accredited Laboratory" },
];

const why = [
  { ic: "shield", t: "Certified Quality", d: "IS/ISO 9001:2015, ISO 14001:2015 & ISO 45001:2018 certified with an NABL-accredited geotechnical laboratory.", c: "#0c5a34" },
  { ic: "users", t: "Multidisciplinary Team", d: "Experienced engineers, planners and specialists covering geotechnical, transportation, environmental and urban sectors.", c: "#e8751a" },
  { ic: "handshake", t: "Client-Centric Approach", d: "Practical, timely, cost-effective solutions with a proven track record across government, industrial and private projects.", c: "#127a46" },
];

function Stars({ rating }: { rating: number }) {
  const n = Math.max(1, Math.min(5, rating));
  return (
    <span className="stars" aria-label={`${n} star rating`}>
      {Array.from({ length: n }).map((_, i) => <Icon key={i} name="star" />)}
    </span>
  );
}

function shorten(s: string, n = 84) {
  if (!s || s.length <= n) return s;
  const cut = s.slice(0, n);
  const sp = cut.lastIndexOf(" ");
  return cut.slice(0, sp > 45 ? sp : n).trim() + "…";
}

export default function Home() {
  const site = useContent("site", siteJson);
  const services = useContent("services", servicesData).items;
  const testimonials = useContent("testimonials", testimonialsJson).items;
  const homeStats = useContent("home_stats", homeStatsJson);

  const heroQuotes = testimonials.slice(0, 4);
  const [qIdx, setQIdx] = useState(0);
  useEffect(() => {
    if (heroQuotes.length <= 1) return;
    const t = setInterval(() => setQIdx((i) => (i + 1) % heroQuotes.length), 5500);
    return () => clearInterval(t);
  }, [heroQuotes.length]);
  const q = heroQuotes[qIdx] || heroQuotes[0];

  return (
    <>
      {/* ===== HERO (Dastur-style) ===== */}
      <header className="hero">
        <HeroSlideshow />
        <div className="hero-inner">
          <div className="hero-left">
            <span className="hero-badge"><Icon name="shield" /> ISO 9001:2015 · NABL Accredited · Est. {site.founded}</span>
            <h1>Engineering a <span className="grad">Stronger Tomorrow</span></h1>
            <p>Geotechnical · Highway &amp; Bridge · Environmental · NABL Lab — since {site.founded}.</p>
            <div className="hero-cta">
              <Link to="/services" className="btn btn-accent">Explore Our Services <Icon name="arrow" className="icon-arrow" /></Link>
              <a href={site.brochure} className="btn btn-glass" download><Icon name="download" /> Download Brochure</a>
            </div>
          </div>

          {q && (
            <figure className="hero-quote-br" key={qIdx}>
              <div className="hq-mark" aria-hidden="true"><Icon name="quote" /></div>
              <blockquote>{shorten(q.text)}</blockquote>
              <cite>— {q.name} <span>· {q.org}</span></cite>
            </figure>
          )}
        </div>
      </header>

      {/* ===== STATS ===== */}
      <section className="stats" aria-label="Company highlights">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <b>{s.n}</b>
            <span>{s.label}</span>
          </div>
        ))}
      </section>

      {/* ===== WHAT WE DO — hover-reveal photo cards ===== */}
      <section className="section container">
        <Reveal>
          <span className="chip">What we do</span>
          <h2 className="section-title">Eight wings of engineering, one standard of excellence.</h2>
          <p className="section-sub">
            From subsurface investigation to urban beautification — complete consultancy, DPR preparation, design and
            supervision under one roof. Hover any discipline to explore.
          </p>
        </Reveal>
        <div className="svc-grid">
          {services.map((s, i) => (
            <Reveal key={s.id}>
              <Link to="/services" className="svc-card" style={{ "--card-color": i % 2 === 0 ? "#0c5a34" : "#e8751a" } as React.CSSProperties}>
                <img src={s.image} alt={s.title} loading="lazy" />
                <div className="svc-shade" aria-hidden="true" />
                <span className="svc-badge"><Icon name={iconFor(s.emoji)} /></span>
                <div className="svc-num">{String(i + 1).padStart(2, "0")}</div>
                <div className="svc-body">
                  <h3>{s.title}</h3>
                  <div className="svc-desc">{s.summary}</div>
                  <span className="svc-link">Learn more <Icon name="arrow" /></span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== WHY ATTLAS + ABOUT + PROJECT STATS ===== */}
      <section className="section container">
        <Reveal>
          <span className="chip">Why Attlas</span>
          <h2 className="section-title">Precision. Compliance. Delivery.</h2>
        </Reveal>
        <div className="grid grid-3">
          {why.map((f) => (
            <Reveal key={f.t}>
              <div className="card" style={{ height: "100%" }}>
                <div className="card-body">
                  <div className="icon-app" style={{ background: `${f.c}14`, color: f.c }}><Icon name={f.ic} /></div>
                  <h3>{f.t}</h3>
                  <p>{f.d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="about-brief-block">
            <div className="about-brief-text">
              <h3>About Attlas Engineers 'N' Constructors</h3>
              <p>
                Founded in 1993, Attlas Engineers 'N' Constructors Pvt. Ltd. is a multidisciplinary engineering consultancy headquartered in Kolkata, West Bengal. Over three decades, we have built an enviable reputation for technical excellence, integrity and client satisfaction across geotechnical investigation, highway &amp; bridge design, environmental engineering, water resource management and urban infrastructure development.
              </p>
              <p style={{ marginTop: 10 }}>
                Certified under IS/ISO 9001:2015, ISO 14001:2015 and ISO 45001:2018, and operating an NABL-accredited geotechnical laboratory, we deliver precision-driven, compliance-assured results accepted by PWD, NABARD, Railways and all major government departments across India.
              </p>
              <Link to="/company" className="btn btn-brand" style={{ marginTop: 18, display: "inline-flex" }}>Learn More About Us <Icon name="arrow" className="icon-arrow" /></Link>
            </div>
            <div className="about-brief-stats">
              <div className="project-stat-badge ongoing">
                <span className="psb-icon"><Icon name="refresh" /></span>
                <span className="psb-number">{homeStats.ongoing}</span>
                <span className="psb-label">Ongoing Projects</span>
              </div>
              <div className="project-stat-badge completed">
                <span className="psb-icon"><Icon name="checkCircle" /></span>
                <span className="psb-number">{homeStats.completed}+</span>
                <span className="psb-label">Completed Projects</span>
              </div>
              <div className="project-stat-badge years">
                <span className="psb-icon"><Icon name="calendar" /></span>
                <span className="psb-number">{homeStats.years}+</span>
                <span className="psb-label">Years of Expertise</span>
              </div>
              <div className="project-stat-badge clients">
                <span className="psb-icon"><Icon name="handshake" /></span>
                <span className="psb-number">{homeStats.clients}+</span>
                <span className="psb-label">Clients Served</span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ===== TRUSTED BY ===== */}
      <section className="section container">
        <Reveal>
          <span className="chip">Trusted by</span>
          <h2 className="section-title">Clients who build India with us.</h2>
        </Reveal>
        <ClientMarquee />
      </section>

      {/* ===== TESTIMONIALS — marquee ===== */}
      <section className="section container">
        <Reveal>
          <span className="chip">Testimonials</span>
          <h2 className="section-title">What our clients say.</h2>
        </Reveal>
        <div className="testi-marquee-outer">
          <div className="testi-marquee-track">
            {[...testimonials, ...testimonials].map((t, i) => (
              <figure className="testi-card" key={i}>
                <div className="testi-quote-mark" aria-hidden="true"><Icon name="quote" /></div>
                <Stars rating={t.rating} />
                <p>{t.text}</p>
                <cite>
                  {t.name}
                  <span>{t.org}</span>
                </cite>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="section container">
        <Reveal>
          <div className="cta-split">
            <div className="cta-split-left">
              <h2>Have a project in mind?</h2>
              <p>From soil to skyline — talk to our engineers about investigations, DPRs, lab testing or full project consultancy.</p>
            </div>
            <div className="cta-split-right">
              <Link to="/contact" className="btn btn-white">Contact Us</Link>
              <a className="btn btn-glass" target="_blank" rel="noreferrer" href={`https://wa.me/${site.whatsapp}`}><Icon name="whatsapp" /> WhatsApp</a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
