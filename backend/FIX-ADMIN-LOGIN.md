# Admin login — what was broken and how to fix it

## What I found (tested against your live /exec URL on 26 Aug 2026)

```
POST {"action":"login", ...}  → {"error":"Supabase not configured in Apps Script — set SUPABASE_SERVICE_KEY..."}
POST {"action":"chat", ...}   → {"error":"GEMINI_API_KEY not set in Script Properties"}
```

Three separate causes:

**1. The deployed Code.gs reads the Script Properties with the wrong argument.**
In the version running live:

```js
var GEMINI_API_KEY       = getProp_("AQ.Ab8RN6Lb1i7...");     // ❌
var SUPABASE_SERVICE_KEY = getProp_("eyJhbGciOiJIUzI1NiI..."); // ❌
```

`getProp_()` takes the **property NAME**, not the secret. Passing the key
itself means it looks up a property literally called `AQ.Ab8RN6...`, which
does not exist → both variables end up `""` → login returns
"Supabase not configured". Correct form (already in `Code.gs`):

```js
var GEMINI_API_KEY       = getProp_("GEMINI_API_KEY");
var SUPABASE_SERVICE_KEY = getProp_("SUPABASE_SERVICE_KEY");
```

**2. The Supabase key in that line is the ANON key, not service_role.**
I verified against your project: the `admins` table has RLS on with no anon
policy, so the anon key reads back `[]` and every login is "Invalid username
or password", even once cause #1 is fixed. Login needs the **service_role**
key.

**3. `ADMIN_TOKEN_SECRET` was never set**, so login would have failed at the
next line anyway.

## What I changed in `Code.gs`

- `ADMIN_TOKEN_SECRET` is now **auto-generated and stored** on first use — one
  less thing that can be forgotten.
- Login now has a **fallback to Script Properties** (`ADMIN_USERNAME` /
  `ADMIN_PASSWORD`), so the admin panel works even before the Supabase
  service key is in place. Supabase `admins` is still tried first.
- A 401/403 from Supabase (i.e. the anon key pasted by mistake) is logged and
  no longer silently masquerades as a wrong password.
- New diagnostic: `POST {"action":"status"}` reports which properties the
  **live** deployment can actually see (no secrets returned).
- `getContent` / `saveContent` now say plainly when Supabase isn't configured.
- `src/lib/admin.ts`: a non-JSON reply (undeployed Web App / wrong sharing
  setting) now shows a readable message instead of "Unexpected token '<'".

## Steps to make it work

1. Apps Script editor → replace **all** of Code.gs with this repo's
   `backend/Code.gs`, Save.
2. Project Settings → Script Properties → add:
   - `SUPABASE_SERVICE_KEY` = Supabase → Project Settings → API → **service_role**
     (needed to SAVE content; login works without it via the fallback)
   - `GEMINI_API_KEY` = a fresh key from https://aistudio.google.com/apikey
     (rotate the old one — it was pasted into a chat)
   - `ADMIN_USERNAME` and `ADMIN_PASSWORD` — pick your own; see the warning below
3. **Deploy → Manage deployments → ✎ edit → Version: New version → Deploy.**
   Editing Code.gs alone does NOT change the live /exec URL. This step is
   mandatory or nothing above takes effect.
4. Verify without touching the site:

```bash
curl -sL -X POST "<your /exec URL>" -H "Content-Type: text/plain" \
  -d '{"action":"status"}'
```

   Expect `supabaseServiceKeySet: true`, `supabaseKeyRole: "service_role"`
   (if it says `"anon"`, that is cause #2 again), `geminiKeySet: true` and
   `adminTokenSecretSet: true`.
5. Log in at `/admin`. Then `npm run build` and deploy to Netlify (the
   frontend change in step "src/lib/admin.ts" only affects error messages).

## ⚠️ Change the admin password

`admin-setup.sql` in this repo contains the default login in plain text
(`attlas_admin` / `Attlas@2026#Kol75`) and its SHA-256 hash is also the
built-in fallback in Code.gs. Anyone with the repo can log into /admin. Set
`ADMIN_USERNAME` + `ADMIN_PASSWORD` in Script Properties (they override the
default), and update the `admins` row in Supabase with the new SHA-256 hash.
