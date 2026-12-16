import siteJson from "../content/site.json";
import teamJson from "../content/team.json";
import projectHighlightsJson from "../content/project_highlights.json";
import newOffersJson from "../content/new_offers.json";
import { useContent } from "../lib/content";
import Reveal from "../components/Reveal";
import Icon, { iconFor } from "../components/Icon";

const palette = ["#0c5a34", "#e8751a", "#127a46", "#c65f11", "#158a4f"];
const offerColors = ["#0c5a34", "#c65f11", "#127a46"];
const hcColors = ["#0c5a34", "#e8751a", "#127a46", "#c65f11", "#158a4f", "#0c5a34"];
const strengths = [
  { ic: "calendar", t: "30+ Years of Expertise", d: "Across geotechnical, environmental, infrastructure and transportation sectors." },
  { ic: "award", t: "ISO & NABL Certified", d: "Certified laboratory ensuring quality, accuracy and reliability in testing and reporting." },
  { ic: "ruler", t: "End-to-End Execution", d: "DPR preparation, detailed design, supervision and complete project management." },
  { ic: "hardhat", t: "Multidisciplinary Team", d: "Skilled engineers, planners and technical specialists under one roof." },
  { ic: "handshake", t: "Client-Centric Approach", d: "Practical, timely and cost-effective solutions focused on your outcomes." },
  { ic: "satellite", t: "Advanced Technology", d: "Modern tools for survey, design, modeling and laboratory analysis with a proven track record." },
];
const initials = (name: string) =>
  name.replace(/^Er\.\s*/, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("");

function TeamAvatar({ name, photo, color }: { name: string; photo?: string; color: string }) {
  if (photo) {
    return (
      <div className="team-photo-wrap" style={{ background: color }}>
        <img src={photo} alt={name} />
      </div>
    );
  }
  return (
    <div className="avatar upload-hint" style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}>
      {initials(name)}
      <span className="upload-tooltip">Upload photo via Admin panel</span>
    </div>
  );
}


export default function Company() {
  const site = useContent("site", siteJson);
  const team = useContent("team", teamJson);
  const highlights = useContent("project_highlights", projectHighlightsJson).items;
  const offers = useContent("new_offers", newOffersJson).items;

  return (
    <>
      {/* ===== HERO ===== */}
      <header className="page-hero about-hero" style={{ background: "linear-gradient(120deg, #063d23, #0c5a34 60%, #127a46)" }}>
        <div className="hero-photo" style={{ backgroundImage: "url(/images/services/building-industrial.jpg)" }} aria-hidden="true" />
        <div className="about-hero-inner">
          <div className="about-hero-text">
            <h1>Three decades of engineering integrity.</h1>
            <p>
              Founded in {site.founded}, {site.name} is a multidisciplinary engineering consultancy with a reputation for
              technical excellence, integrity and client satisfaction.
            </p>
            <div className="badge-row">
              {site.certifications.map((c) => <span key={c}><Icon name="shield" /> {c}</span>)}
            </div>
          </div>
        </div>
      </header>

      {/* ===== ABOUT / VISION / MISSION ===== */}
      <section className="section container">
        <div className="grid grid-2">
          <Reveal>
            <div className="card" style={{ height: "100%" }}>
              <div className="card-body">
                <div className="icon-app" style={{ background: "#e9f4ed", color: "#0c5a34" }}><Icon name="building" /></div>
                <h3>About Us</h3>
                <p>
                  Attlas Engineers 'N' Constructors Pvt. Ltd. is committed to delivering high-quality, innovative and
                  sustainable solutions across a wide spectrum of infrastructure sectors. Established in 1993, the company
                  brings over 30 years of collective expertise through its Principals and Core Team Members.
                </p>
                <p style={{ marginTop: 10 }}>
                  We are certified under IS/ISO 9001:2015 (Quality Management), ISO 14001:2015 (Environmental Management)
                  and ISO 45001:2018 (Occupational Health &amp; Safety), and operate an NABL-accredited geotechnical
                  laboratory — ensuring precision, compliance and reliability in all investigations and material testing.
                </p>
                <p style={{ marginTop: 10 }}>
                  Our services span Geotechnical &amp; Geophysical Engineering, Highway &amp; Bridge Design, Environmental
                  Planning, Infrastructure Development, Water Resource Management, Urban Landscape Projects and Construction
                  Supervision — including DPRs, site investigations, laboratory testing and end-to-end project management
                  across public and private sectors.
                </p>
                <p style={{ marginTop: 10 }}>
                  We have successfully served clients including PWD West Bengal, NABARD/NABCONS, Mackintosh Burn, PHE
                  Directorate, KMDA, NKDA, Eastern &amp; South Eastern Railway, AMUL, Hyundai and many more — delivering
                  projects that range from district highways to national infrastructure corridors.
                </p>
              </div>
            </div>
          </Reveal>
          <div style={{ display: "grid", gap: 18 }}>
            <Reveal>
              <div className="card">
                <div className="card-body">
                  <div className="icon-app" style={{ background: "#fdf1e5", color: "#c65f11" }}><Icon name="eye" /></div>
                  <h3>Our Vision</h3>
                  <p>
                    To be recognized as a leading multidisciplinary engineering consultancy that drives sustainable
                    development and technological excellence, while consistently delivering value to clients,
                    communities, and the environment.
                  </p>
                </div>
              </div>
            </Reveal>
            <Reveal>
              <div className="card">
                <div className="card-body">
                  <div className="icon-app" style={{ background: "#e9f4ed", color: "#127a46" }}><Icon name="target" /></div>
                  <h3>Our Mission</h3>
                  <ul>
                    <li><Icon name="check" /> Innovative, reliable, and cost-effective engineering solutions tailored to client needs</li>
                    <li><Icon name="check" /> The highest standards of quality, safety, and environmental responsibility</li>
                    <li><Icon name="check" /> Long-term partnerships through integrity, transparency, and technical excellence</li>
                    <li><Icon name="check" /> Continuous investment in knowledge, people, and technology for future-ready infrastructure</li>
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===== LEADERSHIP ===== */}
      <section className="section container">
        <Reveal>
          <span className="chip">Leadership</span>
          <h2 className="section-title">Guided by experience.</h2>
        </Reveal>
        <Reveal>
          <div className="director">
            <div className="director-side">
              {team.director.photo
                ? <div className="director-photo-frame-sm"><img src={team.director.photo} alt={team.director.name} /></div>
                : <div className="avatar" style={{ background: "linear-gradient(135deg,#f6a24a,#e8751a)" }}>{initials(team.director.name)}</div>
              }
              <h3 style={{ fontSize: "1.4rem", fontWeight: 900, letterSpacing: "-0.02em", marginTop: 12 }}>{team.director.name}</h3>
              <span style={{ color: "#f2a73b", fontWeight: 800, textTransform: "uppercase", fontSize: "0.76rem", letterSpacing: "0.07em" }}>
                {team.director.role} · {team.director.experience}
              </span>
              <p style={{ fontSize: "0.78rem", marginTop: 12, color: "rgba(255,255,255,0.76)" }}>{team.director.qualifications}</p>
            </div>
            <div className="director-main">
              <p>{team.director.bio}</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ===== TEAM ===== */}
      <section className="section container">
        <Reveal>
          <span className="chip">Our team</span>
          <h2 className="section-title">The people behind the projects.</h2>
        </Reveal>
        <div className="grid grid-3">
          {team.members.map((m, i) => (
            <Reveal key={m.name}>
              <div className="card team-card" style={{ height: "100%" }}>
                <div className="card-body">
                  <TeamAvatar name={m.name} photo={m.photo || undefined} color={palette[i % palette.length]} />
                  <h3 style={{ marginTop: 12 }}>{m.name}</h3>
                  <span className="role-pill" style={{ background: `${palette[i % palette.length]}1A`, color: palette[i % palette.length] }}>{m.role}</span>
                  <div className="quali">{m.qualifications} · {m.experience}</div>
                  <p style={{ fontSize: "0.86rem" }}>{m.bio}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== PROJECT HIGHLIGHTS ===== */}
      <section className="section container">
        <Reveal>
          <span className="chip">Project Scale</span>
          <h2 className="section-title">Projects at their highest.</h2>
          <p className="section-sub">
            A showcase of our most significant project milestones — by scale, complexity and value delivered.
          </p>
        </Reveal>
        <div className="highlights-grid">
          {highlights.map((h, i) => (
            <Reveal key={i}>
              <div className="highlight-card" style={{ "--hc-color": hcColors[i % hcColors.length] } as React.CSSProperties}>
                <div className="hc-icon"><Icon name={iconFor(h.icon)} /></div>
                <div className="hc-title">{h.title}</div>
                <div className="hc-label">{h.label}</div>
                <p className="hc-desc">{h.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== NEW OFFERS ===== */}
      <section className="section container">
        <Reveal>
          <span className="chip">New Offers</span>
          <h2 className="section-title">Our service packages.</h2>
          <p className="section-sub">
            Tailored engineering service bundles — precise, compliant and designed around your project's needs.
          </p>
        </Reveal>
        <div className="grid grid-3">
          {offers.map((o, i) => {
            const oc = offerColors[i % offerColors.length];
            return (
            <Reveal key={i}>
              <div className="card offer-card" style={{ height: "100%" }}>
                <span className="offer-accent" style={{ background: oc }} />
                <div className="card-body">
                  <div className="offer-head">
                    <div className="offer-icon" style={{ background: `${oc}12`, color: oc }}><Icon name={iconFor(o.icon)} /></div>
                    {o.badge && <span className="offer-badge" style={{ color: oc, background: `${oc}10`, borderColor: `${oc}33` }}>{o.badge}</span>}
                  </div>
                  <h3 style={{ color: oc }}>{o.title}</h3>
                  <p>{o.desc}</p>
                  <ul style={{ marginTop: 12 }}>
                    {o.features.map((f: string, fi: number) => (
                      <li key={fi}>
                        <Icon name="check" style={{ color: oc }} /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          );})}
        </div>
        <Reveal>
          <div style={{ marginTop: 26, textAlign: "center" }}>
            <a href={site.brochure} className="btn btn-brand" download><Icon name="download" /> Download Company Brochure (PDF)</a>
          </div>
        </Reveal>
      </section>

      {/* ===== CORE STRENGTHS ===== */}
      <section className="section container">
        <Reveal>
          <span className="chip">Core strengths</span>
          <h2 className="section-title">Why clients keep coming back.</h2>
        </Reveal>
        <div className="grid grid-3">
          {strengths.map((f, i) => (
            <Reveal key={f.t}>
              <div className="card" style={{ height: "100%" }}>
                <div className="card-body">
                  <div className="icon-app" style={{ background: `${palette[i % palette.length]}14`, color: palette[i % palette.length] }}><Icon name={f.ic} /></div>
                  <h3 style={{ fontSize: "1.02rem" }}>{f.t}</h3>
                  <p style={{ fontSize: "0.86rem" }}>{f.d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
