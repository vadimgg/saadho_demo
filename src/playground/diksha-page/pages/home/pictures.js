import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  ['/assets/photos/gurudev-by-lamplight.jpg', '/assets/photos/sangha/greeting.jpg', '/assets/paintings/{golden-pillar,linga-no-ring}.webp'],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/**
 * A picture by its name in assets/images.yaml, a painting with its focus as { x, y }. On the site a section's `read` hands it over (photoNamed,
 * paintingNamed: lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 */
export function picture(name) {
  const { file, focus, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  const [x, y] = focus?.split(' ') ?? [];
  return { name, src, width, height, ...about, ...(focus && { focus: { x, y } }) };
}
