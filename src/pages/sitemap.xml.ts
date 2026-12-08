import type { APIRoute } from 'astro';
import { SITE_URL, navigation, legalNavigation } from '../config/site';
import { brands } from '../data/brands';
import { techniques } from '../data/techniques';

export const GET: APIRoute = () => {
  const paths = [
    '/', '/theme-studio/', ...navigation.map(({ href }) => href), ...legalNavigation.map(({ href }) => href),
    ...brands.map(({ slug }) => `/design-md/${slug}/`),
    ...techniques.map(({ id }) => `/guides/${id}/`),
  ].filter((path) => !/^\/api(?:\/|$)/.test(path));
  const localized = paths.map((path) => `/zh${path}`);
  const urls = [...paths, ...localized].map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
