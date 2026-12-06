import type { APIRoute } from 'astro';
import { brands, brandMarkdown, mitNotice } from '../../../data/brands';

export function getStaticPaths() {
  return brands.map(({ slug }) => ({ params: { slug } }));
}
export const GET: APIRoute = ({ params }) => {
  const source = brandMarkdown(params.slug!);
  return new Response(`${source.trimEnd()}\n\n---\n\n${mitNotice}`, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
