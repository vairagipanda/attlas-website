/**
 * Pre-renders every route to static HTML so crawlers get full content
 * without executing JavaScript. Also generates sitemap.xml.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE_URL = process.env.SITE_URL || "https://attlasengineers.netlify.app";

const { render, routesMeta } = await import(pathToFileURL(resolve(root, "dist-ssr/entry-server.js")).href);
const template = readFileSync(resolve(root, "dist/index.html"), "utf-8");
if (!template.includes("<!--app-html-->")) {
  console.error("dist/index.html has no placeholders — run a fresh `npm run build` (do not run prerender twice).");
  process.exit(1);
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const orgJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Attlas Engineers N Constructors Pvt. Ltd.",
  alternateName: "ATTLAS Engineers",
  slogan: "Innovative Solutions for a Stronger Tomorrow.",
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo.png`,
  foundingDate: "1993",
  telephone: "+91-33-2416-3444",
  email: "atlasengineers.kol@gmail.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "A-53, Survey Park",
    addressLocality: "Kolkata",
    postalCode: "700075",
    addressRegion: "West Bengal",
    addressCountry: "IN",
  },
  areaServed: "IN",
  knowsAbout: [
    "Geotechnical Investigation", "Highway and Bridge Engineering", "Environmental Engineering",
    "Water Body Rejuvenation", "Soil Testing Laboratory", "Detailed Project Reports",
    "Site Supervision", "Urban Infrastructure Development",
  ],
});

const allRoutes = [
  ...routesMeta,
  { path: "/admin", title: "Admin — ATTLAS Content Manager", description: "Restricted admin area.", noindex: true },
];
for (const meta of allRoutes) {
  const appHtml = render(meta.path);
  const url = `${SITE_URL}${meta.path === "/" ? "" : meta.path}`;
  const head = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Attlas Engineers N Constructors Pvt. Ltd." />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE_URL}/images/logo.png" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="robots" content="${meta.noindex ? "noindex, nofollow" : "index, follow"}" />`,
    `<script type="application/ld+json">${orgJsonLd}</script>`,
  ].join("\n    ");

  const html = template
    .replace("<!--seo-head-->", head)
    .replace("<!--app-html-->", appHtml);

  const outDir = meta.path === "/" ? resolve(root, "dist") : resolve(root, `dist${meta.path}`);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(resolve(outDir, "index.html"), html);
  // Also emit /route.html so extensionless URLs resolve on any static server
  if (meta.path !== "/") writeFileSync(resolve(root, `dist${meta.path}.html`), html);
  console.log(`✓ prerendered ${meta.path}`);
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routesMeta
  .map(
    (m) => `  <url>
    <loc>${SITE_URL}${m.path === "/" ? "/" : m.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${m.path === "/" ? "1.0" : "0.8"}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
writeFileSync(resolve(root, "dist/sitemap.xml"), sitemap);
console.log("✓ sitemap.xml generated");
