import { useRef, useState, type FormEvent } from "react";
import { CONFIG } from "../config";
import siteJson from "../content/site.json";
import { useContent } from "../lib/content";
import Reveal from "../components/Reveal";
import Icon from "../components/Icon";

const openings = [
  { title: "Geotechnical Engineer", type: "Full-time", loc: "Kolkata", ic: "layers", desc: "Plan and interpret sub-soil investigations, SPT & lab data; prepare IS-code geotechnical reports and foundation recommendations." },
  { title: "Highway & Bridge Design Engineer", type: "Full-time", loc: "Kolkata", ic: "road", desc: "Prepare DPRs, pavement & geometric design (IRC/IS), BOQs and drawings for road and bridge projects." },
  { title: "Laboratory Technician (NABL)", type: "Full-time", loc: "Kolkata", ic: "microscope", desc: "Conduct IS 2720 series soil & material tests, maintain calibration and generate computerized NABL reports." },
  { title: "Site Supervisor / Engineer", type: "Full-time", loc: "West Bengal / Odisha", ic: "hardhat", desc: "Day-to-day supervision, quality control and progress monitoring of civil, structural and MEP works." },
  { title: "AutoCAD Draftsman", type: "Full-time", loc: "Kolkata", ic: "ruler", desc: "Produce accurate engineering drawings, cross-sections and layouts from design inputs." },
  { title: "Environmental Engineer", type: "Full-time", loc: "Kolkata", ic: "leaf", desc: "Design STP/WWTP, EIA studies, stormwater and rainwater harvesting systems and clearance support." },
];

const perks = [
  { ic: "award", t: "Learn from the best", d: "Work directly with senior engineers and a 30+ year knowledge base across disciplines." },
  { ic: "layers", t: "Real, varied projects", d: "From district highways to national corridors, labs to water bodies — no two weeks alike." },
  { ic: "shield", t: "Growth & stability", d: "An ISO-certified, NABL-accredited firm investing in people, tools and technology." },
];

export default function Career() {
  const site = useContent("site", siteJson);
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [errMsg, setErrMsg] = useState("");
  const [fileName, setFileName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function readFileAsBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ""));
      r.onerror = () => reject(new Error("Could not read file"));
      r.readAsDataURL(file);
    });
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fileRef.current?.files?.[0];

    if (!file) { setState("err"); setErrMsg("Please attach your CV (PDF or Word)."); return; }
    if (file.size > 8 * 1024 * 1024) { setState("err"); setErrMsg("CV is too large — please keep it under 8 MB."); return; }

    setState("sending"); setErrMsg("");
    try {
      const dataUrl = await readFileAsBase64(file);
      const payload = {
        action: "career",
        name: fd.get("name"),
        email: fd.get("email"),
        phone: fd.get("phone"),
        position: fd.get("position"),
        experience: fd.get("experience"),
        message: fd.get("message"),
        filename: file.name,
        mimeType: file.type || "application/octet-stream",
        dataBase64: dataUrl,
      };
      if (!CONFIG.chatEndpoint) throw new Error("no-endpoint");
      const res = await fetch(CONFIG.chatEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.ok) { setState("ok"); form.reset(); setFileName(""); }
      else { setState("err"); setErrMsg(data.error || "Something went wrong. Please email your CV to us directly."); }
    } catch {
      setState("err");
      setErrMsg(`Couldn't submit right now. Please email your CV to ${site.emails[0]} or WhatsApp ${site.whatsapp}.`);
    }
  }

  return (
    <>
      <header className="page-hero" style={{ background: "linear-gradient(120deg, #063d23, #0c5a34 60%, #127a46)" }}>
        <div className="hero-photo" style={{ backgroundImage: "url(/images/services/geotechnical-work.jpeg)" }} aria-hidden="true" />
        <h1>Build your career with ATTLAS.</h1>
        <p>
          Join a multidisciplinary engineering firm shaping India's infrastructure since 1993. We're always looking for
          driven engineers, technicians and specialists who take pride in precision.
        </p>
        <div className="badge-row">
          <span><Icon name="handshake" /> Collaborative culture</span>
          <span><Icon name="award" /> ISO &amp; NABL environment</span>
          <span><Icon name="layers" /> Diverse projects</span>
        </div>
      </header>

      {/* Why join */}
      <section className="section container">
        <Reveal>
          <span className="chip">Why join us</span>
          <h2 className="section-title">Grow where engineering matters.</h2>
        </Reveal>
        <div className="grid grid-3">
          {perks.map((p) => (
            <Reveal key={p.t}>
              <div className="card" style={{ height: "100%" }}>
                <div className="card-body">
                  <div className="icon-app"><Icon name={p.ic} /></div>
                  <h3>{p.t}</h3>
                  <p>{p.d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Open positions */}
      <section className="section container">
        <Reveal>
          <span className="chip">Open positions</span>
          <h2 className="section-title">Current openings.</h2>
          <p className="section-sub">Don't see your exact role? Apply anyway — we review every CV and keep strong profiles on file.</p>
        </Reveal>
        <div className="grid grid-3">
          {openings.map((o) => (
            <Reveal key={o.title}>
              <div className="card" style={{ height: "100%" }}>
                <div className="card-body">
                  <div className="icon-app"><Icon name={o.ic} /></div>
                  <h3>{o.title}</h3>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "6px 0 10px" }}>
                    <span className="role-pill">{o.type}</span>
                    <span className="role-pill" style={{ background: "#fdf1e5", color: "#c65f11" }}>{o.loc}</span>
                  </div>
                  <p style={{ fontSize: "0.86rem" }}>{o.desc}</p>
                  <a href="#apply" className="geo-link" style={{ color: "var(--accent-dark)", marginTop: 12 }}>Apply now <Icon name="arrow" /></a>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Application form */}
      <section className="section container" id="apply">
        <Reveal>
          <div className="card">
            <div className="card-body" style={{ padding: "clamp(24px, 4vw, 40px)" }}>
              <span className="chip">Apply now</span>
              <h2 className="section-title" style={{ fontSize: "1.6rem", marginBottom: 8 }}>Submit your application.</h2>
              <p className="section-sub" style={{ marginBottom: 18 }}>Fill in your details and attach your CV (PDF or Word). Your application reaches our team directly by email.</p>

              {state === "ok" ? (
                <div className="admin-msg" style={{ background: "#e9f4ed", color: "#0c5a34", fontSize: "0.95rem", padding: "16px 18px" }}>
                  <Icon name="checkCircle" /> Thank you! Your application and CV have been sent to our team. We'll be in touch if there's a fit.
                </div>
              ) : (
                <form className="form-grid" onSubmit={submit}>
                  <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
                    <input name="name" placeholder="Full name *" required aria-label="Full name" />
                    <input name="phone" placeholder="Phone / WhatsApp *" required aria-label="Phone" />
                  </div>
                  <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
                    <input name="email" type="email" placeholder="Email address *" required aria-label="Email" />
                    <input name="experience" placeholder="Years of experience" aria-label="Experience" />
                  </div>
                  <select name="position" required aria-label="Position" className="af-input" style={{ padding: "12px 14px" }} defaultValue="">
                    <option value="" disabled>Position applying for *</option>
                    {openings.map((o) => <option key={o.title} value={o.title}>{o.title}</option>)}
                    <option value="Other / General Application">Other / General Application</option>
                  </select>
                  <textarea name="message" placeholder="Brief cover note — why ATTLAS, key skills, notice period…" aria-label="Message" />
                  <label className="cv-drop">
                    <Icon name="download" />
                    <span>{fileName ? fileName : "Attach your CV (PDF or Word, max 8 MB) *"}</span>
                    <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      style={{ display: "none" }} onChange={(e) => setFileName(e.target.files?.[0]?.name || "")} />
                  </label>
                  <button type="submit" className="btn btn-brand" disabled={state === "sending"} style={{ justifyContent: "center" }}>
                    {state === "sending" ? "Submitting…" : <>Submit Application <Icon name="arrow" className="icon-arrow" /></>}
                  </button>
                  {state === "err" && <p className="form-note" style={{ color: "#B91C1C" }}>{errMsg}</p>}
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
