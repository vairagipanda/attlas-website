import siteJson from "../content/site.json";
import { useContent } from "../lib/content";
import Reveal from "../components/Reveal";
import EnquiryForm from "../components/EnquiryForm";
import Icon from "../components/Icon";

export default function Contact() {
  const site = useContent("site", siteJson);
  const offices = [site.corporateOffice, site.registeredOffice, site.laboratory];
  const colors = ["#0c5a34", "#e8751a", "#127a46"];
  const icons = ["building", "bank", "microscope"];

  return (
    <>
      <header className="page-hero" style={{ background: "linear-gradient(120deg, #063d23, #0c5a34 60%, #127a46)" }}>
        <div className="hero-photo" style={{ backgroundImage: "url(/images/services/urban-recreational.jpeg)" }} aria-hidden="true" />
        <h1>Let's build something strong together.</h1>
        <p>Call, mail or drop by — our team in Kolkata is ready to discuss your project, investigation or testing needs.</p>
      </header>

      <section className="section container">
        <div className="grid grid-3">
          {offices.map((o, i) => (
            <Reveal key={o.label}>
              <div className="card contact-tile" style={{ height: "100%" }}>
                <div className="icon-app" style={{ background: `${colors[i]}14`, color: colors[i] }}><Icon name={icons[i]} /></div>
                <h3>{o.label}</h3>
                <p>{o.address}</p>
                <a className="line" href={o.mapUrl} target="_blank" rel="noreferrer" style={{ color: colors[i], fontWeight: 800 }}>
                  <Icon name="pin" /> Open in Google Maps <Icon name="arrow" />
                </a>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="grid grid-2" style={{ marginTop: 20 }}>
          <Reveal>
            <div className="card contact-tile" style={{ height: "100%" }}>
              <div className="icon-app" style={{ background: "#e9f4ed", color: "#0c5a34" }}><Icon name="phone" /></div>
              <h3>Phone</h3>
              {site.phones.map((p) => (
                <a className="line" key={p} href={`tel:${p.replace(/[^+\d]/g, "")}`}><Icon name="phone" /> {p}</a>
              ))}
              <a className="line" target="_blank" rel="noreferrer" style={{ color: "#0c5a34", fontWeight: 800 }}
                href={`https://wa.me/${site.whatsapp}`}><Icon name="whatsapp" /> Chat on WhatsApp <Icon name="arrow" /></a>
            </div>
          </Reveal>
          <Reveal>
            <div className="card contact-tile" style={{ height: "100%" }}>
              <div className="icon-app" style={{ background: "#fdf1e5", color: "#c65f11" }}><Icon name="mail" /></div>
              <h3>Email</h3>
              {site.emails.map((e) => (
                <a className="line" key={e} href={`mailto:${e}`}><Icon name="mail" /> {e}</a>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div className="card" style={{ marginTop: 30 }}>
            <div className="card-body" style={{ padding: "30px" }}>
              <span className="chip">Quick enquiry</span>
              <h2 className="section-title" style={{ fontSize: "1.5rem", marginBottom: 16 }}>Send us a message.</h2>
              <EnquiryForm />
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div style={{ marginTop: 30, borderRadius: "var(--r-md)", overflow: "hidden", boxShadow: "var(--shadow-md)" }}>
            <iframe
              title="Attlas Engineers — 310 Modern Park, Santoshpur, Kolkata"
              src={site.mapEmbed}
              width="100%" height="400" style={{ border: 0, display: "block" }}
              loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen
            />
          </div>
        </Reveal>
      </section>
    </>
  );
}
