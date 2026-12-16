import { useState } from "react";
import projectsJson from "../content/projects.json";
import { useContent } from "../lib/content";
import Reveal from "../components/Reveal";
import ClientMarquee from "../components/ClientMarquee";
import Icon from "../components/Icon";

export default function Projects() {
  const projects = useContent("projects", projectsJson);
  const cats = projects.categories.filter((c) => c.projects.length > 0);
  const [active, setActive] = useState(cats[0]?.id ?? "");
  const activeCat = cats.find((c) => c.id === active) ?? cats[0];

  return (
    <>
      <header className="page-hero" style={{ background: "linear-gradient(120deg, #063d23, #0c5a34 60%, #127a46)" }}>
        <div className="hero-photo" style={{ backgroundImage: "url(/images/services/geotechnical-work.jpeg)" }} aria-hidden="true" />
        <h1>Projects &amp; Clients.</h1>
        <p>
          A selection of major projects successfully undertaken by the firm — demonstrating our commitment to
          engineering excellence and client satisfaction across West Bengal, Odisha and beyond.
        </p>
        <div className="badge-row">
          <span><Icon name="road" /> Highways &amp; Bridges</span>
          <span><Icon name="layers" /> Geotechnical</span>
          <span><Icon name="building" /> Infrastructure</span>
          <span><Icon name="water" /> Water Bodies</span>
        </div>
      </header>

      <section className="section container">
        <div className="tabs" role="tablist" aria-label="Project categories">
          {cats.map((c) => (
            <button key={c.id} role="tab" aria-selected={c.id === active}
              className={`tab ${c.id === active ? "active" : ""}`}
              onClick={() => setActive(c.id)}>
              {c.title} ({c.projects.length})
            </button>
          ))}
        </div>

        {cats.map((cat) => (
          <div key={cat.id} hidden={cat.id !== activeCat.id}>
            <div className="grid grid-2">
              {cat.projects.map((p, i) => (
                <Reveal key={i}>
                  <div className="card" style={{ height: "100%" }}>
                    <div className="card-body">
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                        <span className="chip" style={{ marginBottom: 10 }}>
                          Project {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className={`status-pill ${p.status === "Ongoing" ? "status-ongoing" : "status-delivered"}`}>
                          {p.status}
                        </span>
                      </div>
                      <h3 style={{ fontSize: "1rem", lineHeight: 1.45 }}>{p.name}</h3>
                      <p style={{ marginTop: 10, fontSize: "0.86rem" }}>
                        <b style={{ color: "var(--ink)" }}>Client:</b> {p.client}
                      </p>
                      {p.cost && (
                        <p style={{ marginTop: 6, fontWeight: 800, color: "var(--accent-dark)" }}>Estimated cost: {p.cost}</p>
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="section container">
        <Reveal>
          <span className="chip">Our clients</span>
          <h2 className="section-title">Partners in nation-building.</h2>
          <p className="section-sub">
            Government departments, railways, PSUs and leading private enterprises trust Attlas for investigation,
            design and consultancy.
          </p>
        </Reveal>
        <ClientMarquee />
      </section>
    </>
  );
}
