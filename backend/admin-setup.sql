-- ============================================================
-- Admin login + testimonials — run in Supabase SQL Editor
-- (safe to re-run)
-- ============================================================

-- 1. Admin users (password stored as SHA-256 hash; verified by Apps Script only)
create table if not exists public.admins (
  username      text primary key,
  password_hash text not null,
  created_at    timestamptz not null default now()
);
alter table public.admins enable row level security;
-- NO anon policies: the table is readable only with the service_role key (Apps Script).

-- Default admin — username: attlas_admin  password: Attlas@2026#Kol75
insert into public.admins (username, password_hash)
values ('attlas_admin', '2853253be4ea010c74f7cfd976601170b3bd3949860057feed63ad69e613e69d')
on conflict (username) do update set password_hash = excluded.password_hash;

-- 2. Testimonials content row (editable from the admin panel)
insert into public.content (key, data) values ('testimonials', '{
  "items": [
    { "text": "Attlas delivered our geotechnical investigation reports well within schedule, with thorough IS-code compliance. Their NABL-accredited lab results were accepted without a single query.", "name": "Executive Engineer", "org": "Public Works Department, West Bengal", "rating": 5 },
    { "text": "Professional DPR preparation with excellent field surveys and clear drawings. Their team coordinated seamlessly with our project office throughout.", "name": "Project Manager", "org": "Infrastructure Consultancy Client", "rating": 5 },
    { "text": "Reliable soil testing partner for our plant expansion — accurate results, computerized reports and quick turnaround from their Kolkata laboratory.", "name": "Plant Head", "org": "Private Sector Manufacturing Client", "rating": 5 }
  ]
}'::jsonb)
on conflict (key) do nothing;
