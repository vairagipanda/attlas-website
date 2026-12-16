import { useState } from "react";
import { NavLink } from "react-router-dom";
import Icon from "./Icon";

const links = [
  { to: "/", label: "Home" },
  { to: "/company", label: "About Us" },
  { to: "/services", label: "Services" },
  { to: "/projects", label: "Projects & Clients" },
  { to: "/laboratory", label: "Laboratory" },
  { to: "/certifications", label: "Certifications" },
  { to: "/gallery", label: "Gallery" },
  { to: "/career", label: "Career" },
  { to: "/contact", label: "Contact" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <span className="topbar-item"><Icon name="pin" /> 310 Modern Park, Survey Park, Kolkata - 700075</span>
          <a className="topbar-item" href="tel:03324163444"><Icon name="phone" /> 033-2416 3444</a>
          <a className="topbar-item" href="mailto:atlasengineers.kol@gmail.com"><Icon name="mail" /> atlasengineers.kol@gmail.com</a>
          <span className="iso"><Icon name="shield" /> ISO 9001:2015 Certified · NABL Accredited Lab</span>
        </div>
      </div>
      <nav className="nav" aria-label="Main navigation">
        <NavLink to="/" className="nav-logo" onClick={() => setOpen(false)}>
          <div className="nav-logo-img-wrap">
            <img src="/images/logo.png" alt="Attlas Engineers logo" />
          </div>
          <span className="logo-text">
            ATTLAS
            <em>ENGINEERS 'N' CONSTRUCTORS</em>
            <small>PVT. LTD.</small>
          </span>
        </NavLink>
        <button className="nav-burger" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} size={22} />
        </button>
        <div className={`nav-links ${open ? "open" : ""}`}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === "/"} onClick={() => setOpen(false)}
              className={({ isActive }) => (isActive ? "active" : "")}>
              {l.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
