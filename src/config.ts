/**
 * Backend configuration.
 * - chatEndpoint: your deployed Google Apps Script Web App URL (ends with /exec)
 * - supabaseUrl / supabaseAnonKey: from Supabase → Project Settings → API
 * Values can also be provided via .env (VITE_*) — env wins over the constants below.
 */
const HARDCODED = {
  chatEndpoint: "https://script.google.com/macros/s/AKfycbyHoC09dwh0YhljR0T1-1JloHish21ouKJ-ZSgUa5r90RzaoP-05OumhyjdYmJ6v__M/exec",
  supabaseUrl: "https://fhhmkzkmagytxmmtophf.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZoaG1remttYWd5dHhtbXRvcGhmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM5MjE5MDEsImV4cCI6MjA5OTQ5NzkwMX0.wcRnSJWOSgDNa6pgZJ2F-ymm2YZVqAy0cH9pBxl0Yv8",
};

export const CONFIG = {
  chatEndpoint: (import.meta.env.VITE_CHAT_ENDPOINT as string) || HARDCODED.chatEndpoint,
  supabaseUrl: (import.meta.env.VITE_SUPABASE_URL as string) || HARDCODED.supabaseUrl,
  supabaseAnonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || HARDCODED.supabaseAnonKey,
};
