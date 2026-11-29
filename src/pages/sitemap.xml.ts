import type { APIRoute } from "astro";

const SITE = "https://design.knowhy.net";
const LASTMOD = "2026-11-29";

const ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/icons/", changefreq: "monthly", priority: "0.9" },
  { path: "/resources/", changefreq: "monthly", priority: "0.9" },
  { path: "/skills/", changefreq: "monthly", priority: "0.9" },
  { path: "/ai/", changefreq: "monthly", priority: "0.8" },
  { path: "/privacy/", changefreq: "yearly", priority: "0.3" },
];

export const GET: APIRoute = () => {
  const urls = ROUTES.map(
    (r) => `  <url>
    <loc>${SITE}${r.path}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  ).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
