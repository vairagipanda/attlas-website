/**
 * Admin API — all privileged operations go through the Apps Script backend,
 * which holds the Supabase service key and verifies the admin session token.
 */
import { CONFIG } from "../config";

async function call<T>(payload: Record<string, unknown>): Promise<T> {
  if (!CONFIG.chatEndpoint) throw new Error("Backend endpoint not configured");

  let res: Response;
  try {
    res = await fetch(CONFIG.chatEndpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Could not reach the backend. Check your internet connection and that the Apps Script Web App URL in src/config.ts is correct.");
  }

  // Apps Script answers with an HTML error page (not JSON) when the Web App is
  // not deployed, or is not shared with "Anyone". Surface that clearly instead
  // of the raw "Unexpected token '<'" JSON parse error.
  const text = await res.text();
  let data: { error?: string } & Record<string, unknown>;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      "Backend did not return JSON (HTTP " + res.status + "). The Apps Script Web App is probably not deployed, " +
      "or 'Who has access' is not set to Anyone. Re-deploy it as a NEW version and check the /exec URL."
    );
  }

  if (data.error) throw new Error(String(data.error));
  return data as T;
}

export const getToken = () => sessionStorage.getItem("attlas:admintoken") || "";
export const setToken = (t: string) => sessionStorage.setItem("attlas:admintoken", t);
export const clearToken = () => sessionStorage.removeItem("attlas:admintoken");

export async function login(username: string, password: string): Promise<string> {
  const { token } = await call<{ token: string }>({ action: "login", username, password });
  setToken(token);
  return token;
}

export async function getContent<T>(key: string): Promise<T | null> {
  const { data } = await call<{ data: T | null }>({ action: "getContent", key, token: getToken() });
  return data;
}

export async function saveContent(key: string, data: unknown): Promise<void> {
  await call({ action: "saveContent", key, data, token: getToken() });
  // bust the visitor cache so the editor (and this browser) sees fresh data
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("attlas:"))
      .forEach((k) => localStorage.removeItem(k));
  } catch { /* ignore */ }
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  const dataBase64: string = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
  const { url } = await call<{ url: string }>({
    action: "upload",
    token: getToken(),
    folder,
    filename: file.name,
    mimeType: file.type,
    dataBase64,
  });
  return url;
}
