/**
 * Egress-friendly content loader.
 * Priority: localStorage cache (12h TTL) → Supabase `content` table → bundled JSON fallback.
 * - SSR/prerender always uses the bundled JSON (great for SEO).
 * - Each section is ONE tiny jsonb row, cached client-side, so Supabase free-tier
 *   egress stays minimal (a returning visitor consumes zero egress for 12 hours).
 */
import { useEffect, useState } from "react";
import { CONFIG } from "../config";

const TTL_MS = 12 * 60 * 60 * 1000;

function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(`attlas:${key}`);
    if (!raw) return null;
    const { t, d } = JSON.parse(raw);
    return Date.now() - t < TTL_MS ? (d as T) : null;
  } catch {
    return null;
  }
}

function writeCache(key: string, d: unknown) {
  try {
    localStorage.setItem(`attlas:${key}`, JSON.stringify({ t: Date.now(), d }));
  } catch { /* storage full — ignore */ }
}

export function useContent<T>(key: string, fallback: T): T {
  const [data, setData] = useState<T>(fallback);

  useEffect(() => {
    if (!CONFIG.supabaseUrl || !CONFIG.supabaseAnonKey) return;
    const cached = readCache<T>(key);
    if (cached) {
      setData(cached);
      return;
    }
    fetch(`${CONFIG.supabaseUrl}/rest/v1/content?key=eq.${encodeURIComponent(key)}&select=data`, {
      headers: {
        apikey: CONFIG.supabaseAnonKey,
        Authorization: `Bearer ${CONFIG.supabaseAnonKey}`,
      },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((rows: { data: T }[]) => {
        const d = rows?.[0]?.data;
        if (d) {
          setData(d);
          writeCache(key, d);
        }
      })
      .catch(() => { /* offline / not configured — bundled content is already shown */ });
  }, [key]);

  return data;
}
