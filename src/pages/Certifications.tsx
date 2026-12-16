import siteJson from "../content/site.json";
import { useContent } from "../lib/content";
import Reveal from "../components/Reveal";
import Icon from "../components/Icon";

const expertise = [
  { ic: "leaf", t: "Environmental Engineering" },
  { ic: "layers", t: "Geotechnical Engineering" },
  { ic: "road", t: "Highway & Bridge Design" },
  { ic: "satellite", t: "Advanced Surveying Techniques" },
  { ic: "microscope", t: "Geotechnical Testing Facilities" },
  { ic: "building", t: "Infrastructure Development" },
];

export default function Certifications() {
  const site = useContent("site", siteJson);
  return (
    <>
      <header className="page-hero" style={{ background: "linear-gradient(120deg, #063d23, #0c5a34 60%, #127a46)" }}>
        <div className="hero-photo" style={{ backgroundImage: "url(/images/services/environmental.jpg)" }} aria-hidden="true" />
        <h1>Certified. Accredited. Trusted.</h1>
        <p>
          Established in {site.founded}, we have been providing innovative and dependable engineering solutions
          throughout India for over thirty years. Our dedication to excellence is the foundation of all that we do.
        </p>
      </header>

      <section className="section container">
        <div className="grid grid-2">
          <Reveal>
            <div className="card" style={{ height: "100%" }}>
              <div className="card-body">
                <div className="icon-app" style={{ background: "#e9f4ed", color: "#0c5a34" }}><Icon name="award" /></div>
                <h3>IS/ISO 9001:2015 — Quality Management</h3>
                <p>
                  Our quality management system is certified under IS/ISO 9001:2015, evidencing consistent, controlled
                  and continuously improving processes across every consultancy service we deliver.
                </p>
                <p style={{ marginTop: 12 }}>
                  <a href={site.brochure} download style={{ fontWeight: 800, color: "#0c5a34", display: "inline-flex", alignItems: "center", gap: 6 }}><Icon name="download" /> View ISO 9001:2015 Certificate</a>
                </p>
              </div>
            </div>
          </Reveal>
          <Reveal>
            <div className="card" style={{ height: "100%" }}>
              <div className="card-body">
                <div className="icon-app" style={{ background: "#fdf1e5", color: "#c65f11" }}><Icon name="microscope" /></div>
                <h3>NABL Accreditation — Laboratory</h3>
                <p>
                  Our in-house geotechnical laboratory holds NABL accreditation, ensuring precision, compliance and
                  reliability in every soil, rock and water test we perform per IS 2720 and allied standards.
                </p>
                <p style={{ marginTop: 12 }}>
                  <a href={site.brochure} download style={{ fontWeight: 800, color: "#c65f11", display: "inline-flex", alignItems: "center", gap: 6 }}><Icon name="download" /> View NABL Certificate</a>
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div style={{ marginTop: 36 }}>
            <span className="chip">Our expertise spans</span>
            <div className="grid grid-3" style={{ marginTop: 18 }}>
              {expertise.map((x) => (
                <div key={x.t} className="card">
                  <div className="card-body" style={{ flexDirection: "row", display: "flex", alignItems: "center", gap: 14 }}>
                    <div className="icon-app" style={{ marginBottom: 0 }}><Icon name={x.ic} /></div>
                    <h3 style={{ fontSize: "0.98rem", marginBottom: 0 }}>{x.t}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="cta-band" style={{ marginTop: 44 }}>
            <h2>Three decades. One standard: excellence.</h2>
            <p>
              We persist in fostering impactful infrastructure development across sectors by leveraging a future-focused
              approach and a strong foundation of technical knowledge.
            </p>
            <a href={site.brochure} className="btn btn-white" download><Icon name="download" /> Download Company Profile</a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
