import { Link } from "react-router-dom";
import Icon from "../components/Icon";

export default function NotFound() {
  return (
    <section className="section container" style={{ textAlign: "center", padding: "110px 0" }}>
      <h1 style={{ fontSize: "5rem", fontWeight: 900, letterSpacing: "-0.04em", color: "var(--brand)" }}>404</h1>
      <p style={{ color: "var(--ink-2)", marginBottom: 26 }}>The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn btn-brand"><Icon name="arrowLeft" /> Back to Home</Link>
    </section>
  );
}
