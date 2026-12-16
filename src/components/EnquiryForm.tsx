import { useState, type FormEvent } from "react";
import { CONFIG } from "../config";
import Icon from "./Icon";

export default function EnquiryForm() {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      action: "enquiry",
      name: fd.get("name"),
      phone: fd.get("phone"),
      email: fd.get("email"),
      subject: fd.get("subject"),
      message: fd.get("message"),
    };
    if (!CONFIG.chatEndpoint) {
      // graceful fallback: open the user's mail client pre-filled
      const body = encodeURIComponent(`Name: ${payload.name}\nPhone: ${payload.phone}\n\n${payload.message}`);
      location.href = `mailto:atlasengineers.kol@gmail.com?subject=${encodeURIComponent(String(payload.subject || "Website Enquiry"))}&body=${body}`;
      return;
    }
    setState("sending");
    try {
      const res = await fetch(CONFIG.chatEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.ok) {
        setState("ok");
        form.reset();
      } else setState("err");
    } catch {
      setState("err");
    }
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "1fr 1fr" }}>
        <input name="name" placeholder="Your name *" required aria-label="Your name" />
        <input name="phone" placeholder="Phone / WhatsApp *" required aria-label="Phone number" />
      </div>
      <input name="email" type="email" placeholder="Email address" aria-label="Email address" />
      <input name="subject" placeholder="Subject (e.g. Soil testing enquiry)" aria-label="Subject" />
      <textarea name="message" placeholder="Tell us about your project or testing requirement… *" required aria-label="Message" />
      <button type="submit" className="btn btn-brand" disabled={state === "sending"} style={{ justifyContent: "center" }}>
        {state === "sending" ? "Sending…" : <>Send Enquiry <Icon name="arrow" className="icon-arrow" /></>}
      </button>
      {state === "ok" && <p className="form-note" style={{ color: "#15803D" }}><Icon name="checkCircle" /> Thank you! Your enquiry has been received — we'll get back to you shortly.</p>}
      {state === "err" && <p className="form-note" style={{ color: "#B91C1C" }}>Something went wrong. Please try WhatsApp (8420875280) or email us directly.</p>}
    </form>
  );
}
