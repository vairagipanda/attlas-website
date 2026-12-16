-- ============================================================
-- ATTLAS website — Supabase schema (free-tier friendly)
-- Run this in Supabase → SQL Editor → New query → Run
-- ============================================================

-- 1. All website text content, one tiny jsonb row per section.
--    Small rows + client-side caching keep egress minimal.
create table if not exists public.content (
  key         text primary key,        -- 'site' | 'team' | 'services' | 'projects' | 'clients' | 'labtests' | 'gallery'
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);

-- 2. Media registry — files live in Google Drive; only the LINK is stored here.
create table if not exists public.media (
  id          bigint generated always as identity primary key,
  name        text not null,
  folder      text not null default 'general',   -- gallery / services / lab / clients / certificates
  drive_id    text not null,
  url         text not null,                     -- direct-view Drive URL
  created_at  timestamptz not null default now()
);

-- 3. Enquiries (optional mirror of the Google Sheet log)
create table if not exists public.enquiries (
  id          bigint generated always as identity primary key,
  name        text,
  phone       text,
  email       text,
  subject     text,
  message     text,
  created_at  timestamptz not null default now()
);

-- Row Level Security: public may READ content & media; nobody writes anonymously.
alter table public.content   enable row level security;
alter table public.media     enable row level security;
alter table public.enquiries enable row level security;

create policy "public read content" on public.content for select using (true);
create policy "public read media"   on public.media   for select using (true);
-- no anon insert/update/delete policies => writes only via service_role key
-- (used by the Apps Script backend / Supabase dashboard)
