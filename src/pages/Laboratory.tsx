import labtestsJson from "../content/labtests.json";
import siteJson from "../content/site.json";
import { useContent } from "../lib/content";
import Reveal from "../components/Reveal";
import Icon from "../components/Icon";

function ApparatusGrid({ items }: { items: { name: string; use: string; image: string }[] }) {
  return (
    <div className="grid grid-3">
      {items.map((a) => (
        <Reveal key={a.name}>
          <figure className="card" style={{ height: "100%" }}>
            <div className="card-img" style={{ height: 186, background: "#eef4f0" }}>
              <img src={a.image} alt={`${a.name} — ${a.use}`} loading="lazy" style={{ objectFit: "contain", padding: 12 }} />
            </div>
            <figcaption className="card-body" style={{ paddingTop: 16 }}>
              <h3 style={{ fontSize: "1rem" }}>{a.name}</h3>
              <p style={{ fontSize: "0.83rem" }}>{a.use}</p>
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </div>
  );
}

export default function Laboratory() {
  const labtests = useContent("labtests", labtestsJson);
  const site = useContent("site", siteJson);
  return (
    <>
      <header className="page-hero" style={{ background: "linear-gradient(120deg, #063d23, #0c5a34 60%, #127a46)" }}>
        <div className="hero-photo" style={{ backgroundImage: "url(/images/services/geotechnical-laboratory.jpg)" }} aria-hidden="true" />
        <h1>NABL-accredited laboratory facilities.</h1>
        <p>{labtests.intro}</p>
        <div className="badge-row">
          <span><Icon name="shield" /> NABL Accredited</span>
          <span><Icon name="scroll" /> IS 2720 Series</span>
          <span><Icon name="bolt" /> Fast Computerized Reports</span>
        </div>
      </header>

      <section className="section container">
        <Reveal>
          <span className="chip">Scope of testing</span>
          <h2 className="section-title">NABL certified testing facilities.</h2>
          <p className="section-sub">Fifteen certified test scopes performed against IS standards with calibrated apparatus.</p>
        </Reveal>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sl. No</th>
                <th>Testing Scope</th>
                <th>Test Method / Standard</th>
                <th>Apparatus / Equipment Used</th>
              </tr>
            </thead>
            <tbody>
              {labtests.tests.map((t) => (
                <tr key={t.sl}>
                  <td>{t.sl}</td>
                  <td>{t.scope}</td>
                  <td>{t.standard}</td>
                  <td>{t.apparatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Reveal>
          <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap", justifyContent: "center" }}>
            <a className="btn btn-green" target="_blank" rel="noreferrer"
              href={`https://wa.me/${site.whatsapp}?text=Hello%20Attlas%20Engineers%2C%20I%20want%20to%20enquire%20about%20laboratory%20testing.`}>
              <Icon name="whatsapp" /> Enquire on WhatsApp
            </a>
            <a className="btn btn-brand" href={`mailto:${site.emails[0]}?subject=Laboratory%20Testing%20Enquiry`}>
              <Icon name="mail" /> Email the Lab
            </a>
          </div>
        </Reveal>
      </section>

      <section className="section container">
        <Reveal>
          <span className="chip">Soil laboratory</span>
          <h2 className="section-title">Geotechnical testing apparatus.</h2>
        </Reveal>
        <ApparatusGrid items={labtests.soilApparatus} />
      </section>

      <section className="section container">
        <Reveal>
          <span className="chip">Environmental laboratory</span>
          <h2 className="section-title">Water &amp; environmental testing apparatus.</h2>
        </Reveal>
        <ApparatusGrid items={labtests.envApparatus} />
      </section>
    </>
  );
}
