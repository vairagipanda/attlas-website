import clientsData from "../content/clients.json";
import { useContent } from "../lib/content";

export default function ClientMarquee() {
  const clients = useContent("clients", clientsData).items;
  const doubled = [...clients, ...clients];
  return (
    <div className="marquee" aria-label="Our clients">
      <div className="marquee-track">
        {doubled.map((c, i) => (
          <div className="logo-tile" key={`${c.name}-${i}`}>
            <img src={c.logo} alt={`${c.name} logo`} loading="lazy" height={56} />
            <span>{c.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
