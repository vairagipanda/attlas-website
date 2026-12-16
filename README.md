# Attlas Engineers N Constructors Pvt. Ltd. — Official Website

Official corporate web platform for **Attlas Engineers N Constructors Pvt. Ltd.** (founded 1993, Kolkata, India) — a multidisciplinary engineering consultancy and NABL-accredited geotechnical & environmental testing laboratory.

---

## Purpose

The website serves as the primary digital presence, client intake portal, and content-managed showcase for ATTLAS Engineers, enabling prospective clients, government bodies, and infrastructure partners to:

- Explore **engineering services** across geotechnical investigation, highway & bridge DPR, building & industrial infrastructure, water body rejuvenation, environmental engineering, site supervision, and urban development.
- Inspect **NABL-accredited laboratory capabilities** (soil and water testing per IS 2720 standards).
- Browse **completed & ongoing projects**, client roster, certifications (`IS/ISO 9001:2015`, `ISO 14001:2015`, `ISO 45001:2018`, `NABL`), and site photo gallery.
- Submit **enquiries**, **career applications**, and interact with an **AI-powered chat assistant** trained on company capabilities.
- Manage all site content dynamically via a built-in **`/admin`** dashboard without touching code or redeploying.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 5.8, React Router DOM 7.6 |
| **Build Tool** | Vite 6.3 (`@vitejs/plugin-react`) |
| **SEO & Pre-rendering** | Vite SSR (`src/entry-server.tsx`) + custom Node pre-renderer (`scripts/prerender.mjs`) |
| **Styling & Typography** | Custom CSS (`src/styles/global.css`), Google Fonts (`Open Sans`, `Poppins`) |
| **CMS & Database** | Supabase (PostgreSQL + `jsonb` content tables with Row Level Security) |
| **Serverless Backend** | Google Apps Script Web App (`backend/Code.gs`) |
| **AI Chat Assistant** | Google Gemini API (proxied via Apps Script, logged to Google Sheets) |
| **Media Storage** | Google Drive CDN (uploaded via Apps Script, indexed in Google Sheets & Supabase) |
| **Hosting & CDN** | Netlify (`netlify.toml`) |

---

## Architecture & Key Details

### 1. Pre-rendered Static + Dynamic Hybrid
- **Build-time SSR pre-rendering**: `npm run build` runs TypeScript type-checking (`tsc --noEmit`), builds the client bundle (`dist/`), builds the SSR bundle (`dist-ssr/`), and executes `scripts/prerender.mjs`.
- **Full SEO support**: Every route is pre-rendered into static HTML (`dist/<route>/index.html` and `dist/<route>.html`) with route-specific `<title>`, `<meta name="description">`, canonical `<link>`, Open Graph & Twitter tags, `ProfessionalService` JSON-LD structured data, and an auto-generated `dist/sitemap.xml`.
- **Live CMS hydration**: At runtime, `src/lib/content.ts` fetches live JSONB content from Supabase (cached in `localStorage` for 12 hours to minimize egress) and falls back seamlessly to the bundled `src/content/*.json` files.

### 2. Zero-Cost Backend (`backend/`)
- **AI Chat (`ChatWidget.tsx` → `Code.gs`)**: Routes visitor questions to the Gemini API using Script Properties (`GEMINI_API_KEY`) and logs conversations to Google Sheets.
- **Enquiries & Career Applications (`EnquiryForm.tsx` → `Code.gs`)**: Captures form submissions into Google Sheets and optionally mirrors them to Supabase.
- **Media Uploads (`Code.gs`)**: Uploads images/PDFs to a dedicated Google Drive folder (`ATTLAS Website Assets`) and returns direct CDN URLs.
- **Admin Panel (`/admin`)**: Authenticated via Apps Script (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_TOKEN_SECRET`) to update Supabase `content` rows using the `SUPABASE_SERVICE_KEY` stored securely in Apps Script Script Properties.

### 3. Routes & Pages
| Route | Page | Description |
| :--- | :--- | :--- |
| `/` | `Home` | Hero slideshow, key stats, service highlights, client marquee, testimonials |
| `/company` | `Company` | Company overview, history since 1993, leadership & core team |
| `/services` | `Services` | Full engineering consultancy & infrastructure service catalog |
| `/projects` | `Projects` | Major projects, highlights, and government/enterprise client list |
| `/laboratory` | `Laboratory` | NABL-accredited soil & water testing facilities and IS 2720 test list |
| `/certifications` | `Certifications` | ISO 9001:2015, ISO 14001:2015, ISO 45001:2018 & NABL credentials |
| `/gallery` | `Gallery` | Field & laboratory photography |
| `/career` | `Career` | Open engineering/lab positions and online application form |
| `/contact` | `Contact` | Kolkata office addresses, Google Maps embed, phone/WhatsApp & enquiry form |
| `/admin` | `Admin` | Protected CMS dashboard (`noindex, nofollow`) |

---

## Project Structure

```text
attlas-website/
├── backend/
│   ├── Code.gs               # Google Apps Script backend (AI chat, enquiries, uploads, admin auth)
│   ├── supabase-schema.sql   # Supabase tables & RLS policies
│   ├── seed-content.sql      # Initial JSONB seed data
│   ├── admin-setup.sql       # Admin table setup
│   └── README.md             # Backend deployment guide
├── public/
│   ├── images/               # Static brand & site images
│   ├── brochure.pdf          # Company brochure
│   └── robots.txt            # Crawler directives
├── scripts/
│   └── prerender.mjs         # Static HTML pre-renderer & sitemap.xml generator
├── src/
│   ├── components/           # UI components (Nav, Footer, HeroSlideshow, ChatWidget, EnquiryForm, Seo, etc.)
│   ├── content/              # Bundled JSON content (projects, services, team, labtests, gallery, site, etc.)
│   ├── lib/                  # Supabase content loader & admin client helpers
│   ├── pages/                # Route page components
│   ├── styles/               # Global stylesheet
│   ├── App.tsx               # Route definitions
│   ├── config.ts             # Runtime endpoint & Supabase public anon config
│   ├── entry-server.tsx      # SSR entry for pre-rendering
│   ├── main.tsx              # Client entry
│   └── seo.ts                # Per-route SEO metadata
├── index.html                # HTML shell with SSR placeholders
├── netlify.toml              # Netlify build, redirect & cache-control config
├── package.json              # Scripts & dependencies
└── tsconfig.json             # TypeScript configuration
```

---

## Local Development & Build

```bash
# 1. Install dependencies
npm install

# 2. Start development server (http://localhost:5173)
npm run dev

# 3. Production build (typecheck + client bundle + SSR bundle + pre-render + sitemap)
npm run build

# 4. Preview pre-rendered production build locally
npm run preview
```

### Environment Variables (`.env`)
Optional overrides for `src/config.ts` (see `.env.example`):
```env
VITE_CHAT_ENDPOINT=
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```
Set `SITE_URL` in Netlify environment variables to match your production domain before running `npm run build` so canonical URLs and `sitemap.xml` point to the live domain.

---

## Deployment (Netlify)

1. Connect this repository to **Netlify** (**Add new site → Import from Git**).
2. Build settings are read automatically from `netlify.toml` (`npm run build` → `dist`).
3. Deploy `backend/Code.gs` as a Google Apps Script Web App and configure Script Properties (`GEMINI_API_KEY`, `SUPABASE_SERVICE_KEY`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`).
4. Run `backend/supabase-schema.sql` and `backend/seed-content.sql` in Supabase SQL Editor.

---

## Built & Maintained By

**ABikram Mondal** ([@vairagipanda](https://github.com/vairagipanda))
*Web Developer · Cybersecurity & Automation Expert · Digital Strategist · Story Writer · Educator*

- GitHub: [github.com/vairagipanda](https://github.com/vairagipanda)
- Website: [abikrammondal.com](https://abikrammondal.com)
