# ATTLAS Backend — Setup Guide

Architecture (all free-tier):

```
Website (React, Netlify)
 ├── text content  ← Supabase `content` table (jsonb, cached 12h in browser → tiny egress)
 ├── photos/PDFs   ← Google Drive links (zero Supabase egress for media)
 ├── chat assistant → Apps Script Web App → Gemini API (free tier) → logs to Google Sheet
 ├── enquiry form   → Apps Script → Google Sheet (+ optional Supabase mirror)
 └── file uploads   → Apps Script → Drive folder → link saved in Sheet + Supabase `media`
```

## Step 1 — Deploy the Apps Script (5 min)
1. Open the Google Sheet: https://docs.google.com/spreadsheets/d/1gzAem4n57_28ftBSMJQjh9zOGwvMSKLor7uhnWmGS3I/edit
2. **Extensions → Apps Script**, paste all of `Code.gs`, save.
3. (Optional) run `selfTest` once from the editor to authorize + verify the Gemini key works.
4. **Deploy → New deployment → Web app** — Execute as: **Me**, Who has access: **Anyone** → copy the `/exec` URL.
5. Give me that URL (or paste it yourself into `src/config.ts` → `chatEndpoint`) and rebuild.

The script auto-creates Sheet tabs (`ChatLog`, `Enquiries`, `Uploads`) and the Drive folder
`ATTLAS Website Assets/` with subfolders on first use.

⚠️ The Gemini API key is currently pasted in the code and was shared in chat — once everything
works, move it to **Project Settings → Script Properties** and rotate it in Google AI Studio.

## Step 2 — Supabase (10 min)
1. Create a free project at supabase.com.
2. SQL Editor → run `supabase-schema.sql`, then `seed-content.sql` (loads all current website text).
3. Project Settings → API → copy the **URL** and **anon public** key into `src/config.ts`
   (or `.env`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`), rebuild.
4. (Optional) paste the URL + **service_role** key into `Code.gs` (`SUPABASE_URL`,
   `SUPABASE_SERVICE_KEY`) so Drive uploads and enquiries are auto-registered in Supabase.

### Editing content afterwards
Change any row's `data` in Table Editor → `content` — the site picks it up (visitors see it after
their 12h cache expires; hard-refresh with cleared storage shows it immediately). The bundled JSON
in `src/content/` remains the SEO/prerender + offline fallback.

### Egress protection (free tier = 5 GB/month)
- One jsonb row per section (a few KB), fetched at most once per visitor per 12h (localStorage TTL).
- All images/PDFs served from Google Drive/Netlify, never Supabase.
- RLS allows public SELECT only; all writes need the service key.

## Step 3 — Uploading photos via Drive
POST to the Web App:
```json
{ "action": "upload", "folder": "gallery", "filename": "site.jpg",
  "mimeType": "image/jpeg", "dataBase64": "<base64>" }
```
Returns `{ id, url }` — the `url` (Drive thumbnail CDN, works in <img>) is stored in the Sheet's
`Uploads` tab and Supabase `media`. Use those URLs in `content` rows (e.g. gallery photos).
