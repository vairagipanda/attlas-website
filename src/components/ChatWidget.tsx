import { useEffect, useRef, useState } from "react";
import { CONFIG } from "../config";
import Icon from "./Icon";

interface Msg {
  role: "user" | "bot";
  text: string;
}

const SUGGESTIONS = [
  "What services do you provide?",
  "What soil tests can your lab do?",
  "How do I get a quotation?",
  "Where are your offices?",
];

const GREETING =
  "Hi! I'm the ATTLAS assistant. Ask me anything about our geotechnical investigations, highway & bridge DPRs, lab testing or how to work with us.";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "bot", text: GREETING }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy, open]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: q }]);

    if (!CONFIG.chatEndpoint) {
      setMsgs((m) => [
        ...m,
        {
          role: "bot",
          text: "The assistant isn't connected yet. Meanwhile you can reach us on WhatsApp (8420875280) or atlasengineers.kol@gmail.com.",
        },
      ]);
      return;
    }

    setBusy(true);
    try {
      const history = msgs.slice(-6).map((m) => ({ role: m.role, text: m.text }));
      const res = await fetch(CONFIG.chatEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "chat", message: q, history, page: location.pathname }),
      });
      const data = await res.json();
      setMsgs((m) => [...m, { role: "bot", text: data.reply || data.error || "Sorry, I couldn't answer that. Please try again." }]);
    } catch {
      setMsgs((m) => [
        ...m,
        { role: "bot", text: "I'm having trouble connecting right now. Please try again, or WhatsApp us at 8420875280." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {open && (
        <div className="chat-panel" role="dialog" aria-label="ATTLAS chat assistant">
          <div className="chat-head">
            <span className="chat-head-ic" aria-hidden="true"><Icon name="chat" /></span>
            <div style={{ flex: 1 }}>
              <b>ATTLAS Assistant</b>
              <small>Usually replies instantly</small>
            </div>
            <button className="chat-close" aria-label="Close chat" onClick={() => setOpen(false)}><Icon name="close" /></button>
          </div>
          <div className="chat-body" ref={bodyRef}>
            {msgs.map((m, i) => (
              <div key={i} className={`msg ${m.role === "user" ? "msg-user" : "msg-bot"}`}>{m.text}</div>
            ))}
            {busy && (
              <div className="msg msg-bot typing" aria-label="Assistant is typing">
                <i /><i /><i />
              </div>
            )}
          </div>
          {msgs.length <= 1 && (
            <div className="chat-suggest">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          )}
          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about our services…"
              aria-label="Type your question"
            />
            <button type="submit" aria-label="Send"><Icon name="send" /></button>
          </form>
        </div>
      )}
      <button className="chat-fab" aria-label={open ? "Close chat" : "Open chat assistant"} onClick={() => setOpen(!open)}>
        <Icon name={open ? "close" : "chat"} />
      </button>
    </>
  );
}
