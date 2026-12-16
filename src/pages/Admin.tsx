import { useEffect, useState, type ReactNode } from "react";
import { login, getToken, clearToken, getContent, saveContent, uploadImage } from "../lib/admin";
import Icon, { iconFor } from "../components/Icon";
import siteJson from "../content/site.json";
import teamJson from "../content/team.json";
import servicesJson from "../content/services.json";
import projectsJson from "../content/projects.json";
import clientsJson from "../content/clients.json";
import labtestsJson from "../content/labtests.json";
import galleryJson from "../content/gallery.json";
import testimonialsJson from "../content/testimonials.json";
import ceoQuestionsJson from "../content/ceo_questions.json";
import homeStatsJson from "../content/home_stats.json";
import projectHighlightsJson from "../content/project_highlights.json";
import newOffersJson from "../content/new_offers.json";

/* ---------------- Section registry ---------------- */
const SECTIONS: { key: string; label: string; emoji: string; fallback: unknown; uploadFolder: string }[] = [
  { key: "site", label: "Site & Contact", emoji: "⚙️", fallback: siteJson, uploadFolder: "general" },
  { key: "services", label: "Services", emoji: "🛠️", fallback: servicesJson, uploadFolder: "services" },
  { key: "projects", label: "Projects", emoji: "🏗️", fallback: projectsJson, uploadFolder: "projects" },
  { key: "clients", label: "Clients", emoji: "🤝", fallback: clientsJson, uploadFolder: "clients" },
  { key: "team", label: "Team & Director", emoji: "👷", fallback: teamJson, uploadFolder: "team" },
  { key: "labtests", label: "Laboratory", emoji: "🔬", fallback: labtestsJson, uploadFolder: "lab" },
  { key: "gallery", label: "Gallery", emoji: "🖼️", fallback: galleryJson, uploadFolder: "gallery" },
  { key: "testimonials", label: "Testimonials", emoji: "⭐", fallback: testimonialsJson, uploadFolder: "general" },
  { key: "ceo_questions", label: "Director's Q&A", emoji: "💬", fallback: ceoQuestionsJson, uploadFolder: "general" },
  { key: "home_stats", label: "Home Stats", emoji: "📊", fallback: homeStatsJson, uploadFolder: "general" },
  { key: "project_highlights", label: "Project Highlights", emoji: "🏆", fallback: projectHighlightsJson, uploadFolder: "general" },
  { key: "new_offers", label: "Service Offers", emoji: "🎯", fallback: newOffersJson, uploadFolder: "general" },
];

/* ---------------- Recursive field editor ---------------- */
type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

const LONG_KEYS = ["bio", "summary", "message", "intro", "text", "description", "name"];
const IMG_HINTS = ["image", "logo", "src", "photo"];

function isImageField(key: string, value: string) {
  return (
    IMG_HINTS.some((h) => key.toLowerCase().includes(h)) ||
    value.startsWith("/images/") ||
    value.includes("drive.google.com")
  );
}

function emptyLike(v: Json): Json {
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") {
    const o: { [k: string]: Json } = {};
    Object.entries(v).forEach(([k, val]) => (o[k] = emptyLike(val)));
    return o;
  }
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  return "";
}

function Field({
  k,
  value,
  onChange,
  folder,
}: {
  k: string;
  value: Json;
  onChange: (v: Json) => void;
  folder: string;
}) {
  const [uploading, setUploading] = useState(false);

  if (typeof value === "string") {
    if (isImageField(k, value)) {
      return (
        <div>
          <span className="af-label">{k}</span>
          <div className="af-img-row">
            {value && <img src={value} alt={k} loading="lazy" />}
            <input className="af-input" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Image URL or /images/… path" />
            <label className="af-add" style={{ whiteSpace: "nowrap", cursor: "pointer" }}>
              {uploading ? "Uploading…" : "Upload"}
              <input
                type="file"
                accept="image/*,.pdf"
                style={{ display: "none" }}
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setUploading(true);
                  try {
                    onChange(await uploadImage(f, folder));
                  } catch (err) {
                    alert("Upload failed: " + (err as Error).message);
                  } finally {
                    setUploading(false);
                  }
                }}
              />
            </label>
          </div>
        </div>
      );
    }
    const long = value.length > 90 || LONG_KEYS.some((h) => k.toLowerCase() === h);
    return (
      <div>
        <span className="af-label">{k}</span>
        {long ? (
          <textarea className="af-textarea" value={value} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input className="af-input" value={value} onChange={(e) => onChange(e.target.value)} />
        )}
      </div>
    );
  }
  if (typeof value === "number") {
    return (
      <div>
        <span className="af-label">{k}</span>
        <input className="af-input" type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />
      </div>
    );
  }
  if (typeof value === "boolean") {
    return (
      <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 700, fontSize: "0.85rem" }}>
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} /> {k}
      </label>
    );
  }
  if (Array.isArray(value)) {
    return (
      <div>
        <span className="af-label">{k} ({value.length})</span>
        <div style={{ display: "grid", gap: 10 }}>
          {value.map((item, i) => (
            <div className="af-item" key={i}>
              <div className="af-item-tools">
                <button type="button" disabled={i === 0} onClick={() => { const a = [...value]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; onChange(a); }}>↑</button>
                <button type="button" disabled={i === value.length - 1} onClick={() => { const a = [...value]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; onChange(a); }}>↓</button>
                <button type="button" className="af-del" onClick={() => { if (confirm("Delete this item?")) onChange(value.filter((_, j) => j !== i)); }}>Delete</button>
              </div>
              <Field k={`${i + 1}`} value={item} onChange={(v) => { const a = [...value]; a[i] = v; onChange(a); }} folder={folder} />
            </div>
          ))}
          <button type="button" className="af-add" onClick={() => onChange([...value, value.length ? emptyLike(value[value.length - 1]) : ""]) }>
            ＋ Add {k.replace(/s$/, "")}
          </button>
        </div>
      </div>
    );
  }
  if (value && typeof value === "object") {
    return (
      <div className="af-object">
        {k && <span className="af-label" style={{ marginBottom: 0 }}>{k}</span>}
        {Object.entries(value).map(([ck, cv]) => (
          <Field key={ck} k={ck} value={cv} onChange={(v) => onChange({ ...value, [ck]: v })} folder={folder} />
        ))}
      </div>
    );
  }
  return null;
}

/* ---------------- Section editor ---------------- */
function SectionEditor({ section }: { section: (typeof SECTIONS)[0] }) {
  const [data, setData] = useState<Json | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "saving">("loading");
  const [msg, setMsg] = useState<ReactNode>(null);

  useEffect(() => {
    setState("loading");
    setMsg(null);
    getContent<Json>(section.key)
      .then((remote) => {
        setData(remote ?? (section.fallback as Json));
        if (!remote) setMsg(<span style={{ color: "#C2570A" }}>Loaded from built-in content — Supabase has no row for "{section.key}" yet. Saving will create it.</span>);
        setState("ready");
      })
      .catch((e) => {
        setData(section.fallback as Json);
        setMsg(<span style={{ color: "#C2570A" }}>Could not reach backend ({String(e.message)}). Editing built-in copy; Save will retry.</span>);
        setState("ready");
      });
  }, [section.key]);

  async function save() {
    setState("saving");
    setMsg(null);
    try {
      await saveContent(section.key, data);
      setMsg(<span style={{ color: "#15803D" }}>Saved to Supabase. The live site updates as visitor caches expire (12h) — your own browser sees it immediately.</span>);
    } catch (e) {
      setMsg(<span style={{ color: "#B91C1C" }}>Save failed: {(e as Error).message}</span>);
    }
    setState("ready");
  }

  if (state === "loading" || data === null) return <div className="admin-card">Loading {section.label}…</div>;
  return (
    <div className="admin-card">
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 900, flex: 1, display: "flex", alignItems: "center", gap: 8 }}><Icon name={iconFor(section.emoji)} size={20} /> {section.label}</h2>
        <button className="btn btn-brand" style={{ padding: "11px 24px" }} onClick={save} disabled={state === "saving"}>
          {state === "saving" ? "Saving…" : "Save changes"}
        </button>
      </div>
      {msg && <p className="admin-msg" style={{ background: "#F6F8FF", marginBottom: 14 }}>{msg}</p>}
      <Field k="" value={data} onChange={setData} folder={section.uploadFolder} />
    </div>
  );
}

/* ---------------- Main admin page ---------------- */
export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState(SECTIONS[0].key);

  useEffect(() => {
    document.title = "Admin — ATTLAS";
    if (getToken()) setAuthed(true);
  }, []);

  if (!authed) {
    return (
      <div className="admin-login">
        <img src="/images/logo.png" alt="ATTLAS" width={64} height={40} style={{ objectFit: "contain", margin: "0 auto" }} />
        <h1>Admin Login</h1>
        <p>Attlas Engineers N Constructors — Content Manager</p>
        <form
          className="form-grid"
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            setBusy(true);
            setErr("");
            try {
              await login(String(fd.get("u")), String(fd.get("p")));
              setAuthed(true);
            } catch (ex) {
              setErr((ex as Error).message);
            }
            setBusy(false);
          }}
        >
          <input name="u" placeholder="Username" required autoComplete="username" />
          <input name="p" type="password" placeholder="Password" required autoComplete="current-password" />
          <button className="btn btn-brand" style={{ justifyContent: "center" }} disabled={busy}>
            {busy ? "Signing in…" : "Sign in →"}
          </button>
          {err && <p className="form-note" style={{ color: "#B91C1C" }}>{err}</p>}
        </form>
      </div>
    );
  }

  const active = SECTIONS.find((s) => s.key === tab)!;
  return (
    <div className="admin-wrap">
      <div className="admin-bar">
        <img src="/images/logo.png" alt="" width={54} height={34} style={{ objectFit: "contain" }} />
        <b style={{ flex: 1 }}>ATTLAS Content Manager</b>
        <span style={{ fontSize: "0.78rem", color: "var(--ink-2)", fontWeight: 600 }}>Edits save to Supabase · Images upload to Google Drive</span>
        <button className="af-add af-del" style={{ background: "#FDE8EC", color: "#E11D48" }} onClick={() => { clearToken(); setAuthed(false); }}>
          Log out
        </button>
      </div>
      <div className="admin-tabs">
        {SECTIONS.map((s) => (
          <button key={s.key} className={`tab ${tab === s.key ? "active" : ""}`} style={tab === s.key ? { background: "var(--brand)" } : undefined} onClick={() => setTab(s.key)}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Icon name={iconFor(s.emoji)} size={15} /> {s.label}</span>
          </button>
        ))}
      </div>
      <SectionEditor key={active.key} section={active} />
    </div>
  );
}
