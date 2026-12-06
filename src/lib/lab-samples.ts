const escapeMarker = (id: string) => id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function sampleSection(source: string, id: string) {
  const marker = escapeMarker(id);
  const section = source.match(new RegExp(`/\\* sample: ${marker} \\*/([\\s\\S]*?)/\\* end sample \\*/`));
  if (!section) throw new Error(`Missing sample section ${id}`);
  return section[1].trim();
}

export function reducedMotionCSS() {
  return `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .001ms;
    transition-duration: .001ms;
  }
}`;
}
