import { Link } from "react-router-dom";
import siteJson from "../content/site.json";
import { useContent } from "../lib/content";
import Icon from "./Icon";

export default function Footer() {
  const site = useContent("site", siteJson);
  return (
    <footer>
      <div className="footer-inner">
        <div className="footer-grid">
          <div>
            <h4>{site.name}</h4>
            <p style={{ fontSize: "0.86rem", maxWidth: "38ch", color: "#b4c8bc" }}>
              {site.tagline} Serving India's infrastructure growth since {site.founded} with quality, safety and
              environmental responsibility.
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
              {site.certifications.map((c) => (
                <span key={c} style={{ background: "rgba(255,255,255,0.1)", padding: "5px 12px", borderRadius: 999, fontSize: "0.68rem", fontWeight: 700 }}>
                  {c}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4>Explore</h4>
            <Link to="/company">About Us</Link>
            <Link to="/services">Services</Link>
            <Link to="/projects">Projects &amp; Clients</Link>
            <Link to="/gallery">Gallery</Link>
            <Link to="/career">Career</Link>
          </div>
          <div>
            <h4>Expertise</h4>
            <Link to="/services">Geotechnical</Link>
            <Link to="/services">Highway &amp; Bridge</Link>
            <Link to="/laboratory">NABL Laboratory</Link>
            <Link to="/certifications">Certifications</Link>
          </div>
          <div>
            <h4>Contact</h4>
            <a className="foot-line" href={`tel:${site.phones[1]}`}><Icon name="phone" /> {site.phones.join(" / ")}</a>
            <a className="foot-line" href={`mailto:${site.emails[0]}`}><Icon name="mail" /> {site.emails[0]}</a>
            <a className="foot-line" href={site.corporateOffice.mapUrl} target="_blank" rel="noreferrer">
              <Icon name="pin" /> {site.corporateOffice.address}
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {site.name} All rights reserved.</span>
          <span>ISO 9001:2015 · NABL Accredited · Est. {site.founded}</span>
          <span style={{ width: "100%", textAlign: "center", marginTop: 6 }}>
            Design &amp; Developed by{" "}
            <a href="https://abikrammondal.com" target="_blank" rel="noreferrer" style={{ display: "inline", padding: 0, color: "var(--saffron)" }}>Abikram Mondal</a>
            {" "}· Powered by{" "}
            <a href="https://turtbit.com" target="_blank" rel="noreferrer" style={{ display: "inline", padding: 0, color: "var(--saffron)" }}>Turtbit</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
