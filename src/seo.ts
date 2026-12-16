export interface RouteMeta {
  path: string;
  title: string;
  description: string;
}

const SITE = "Attlas Engineers N Constructors Pvt. Ltd.";

export const routesMeta: RouteMeta[] = [
  {
    path: "/",
    title: `${SITE} — Innovative Solutions for a Stronger Tomorrow`,
    description:
      "Multidisciplinary engineering consultancy in Kolkata since 1993. Geotechnical investigation, highway & bridge DPR, environmental engineering, water body rejuvenation and NABL-accredited soil testing laboratory.",
  },
  {
    path: "/company",
    title: `About Us & Our Team | ${SITE}`,
    description:
      "30+ years of engineering excellence. ISO 9001:2015, ISO 14001:2015, ISO 45001:2018 certified with an NABL-accredited geotechnical laboratory. Meet our director and core team.",
  },
  {
    path: "/services",
    title: `Services — Geotechnical, Highway, Environmental | ${SITE}`,
    description:
      "Geotechnical investigation, highway & bridge engineering, building & industrial infrastructure, water body rejuvenation, environmental engineering, site supervision, NABL lab testing and urban development.",
  },
  {
    path: "/projects",
    title: `Projects & Clients | ${SITE}`,
    description:
      "Major projects for PWD West Bengal, NABARD, Mackintosh Burn, PHE Directorate and more — highways, bridges, geotechnical investigations, cold storages and water body rejuvenation.",
  },
  {
    path: "/laboratory",
    title: `NABL-Accredited Laboratory Facilities | ${SITE}`,
    description:
      "NABL-certified soil and water testing: sieve analysis, Atterberg limits, Proctor compaction, CBR, triaxial, direct shear, consolidation and more, per IS 2720 standards.",
  },
  {
    path: "/certifications",
    title: `Certifications — ISO 9001:2015 & NABL | ${SITE}`,
    description:
      "Certified under IS/ISO 9001:2015 quality management with NABL laboratory accreditation. Three decades of dependable engineering consultancy across India.",
  },
  {
    path: "/gallery",
    title: `Project Gallery | ${SITE}`,
    description:
      "Photo gallery of geotechnical project sites, highway in-situ testing, plate load tests, FWD tests and survey works across West Bengal, Odisha and Assam.",
  },
  {
    path: "/career",
    title: `Careers — Join Our Engineering Team | ${SITE}`,
    description:
      "Explore career opportunities at Attlas Engineers, Kolkata. Openings for geotechnical, highway & bridge, environmental engineers, lab technicians and site supervisors. Apply online with your CV.",
  },
  {
    path: "/contact",
    title: `Contact Us — Kolkata | ${SITE}`,
    description:
      "Reach Attlas Engineers at Survey Park & Modern Park, Kolkata. Call 033-2416 3444 / 8420875280 or email atlasengineers.kol@gmail.com for consultancy and lab testing.",
  },
];

export function metaFor(path: string): RouteMeta {
  return routesMeta.find((r) => r.path === path) ?? routesMeta[0];
}
