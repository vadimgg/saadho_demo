import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  ['/assets/photos/{garden-satsang,sangha-bow}.jpg', '/assets/paintings/shiva-shakti-{linga,face}.webp'],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/**
 * A picture by its name in assets/images.yaml, a painting with its focus as { x, y }. On the site a section's `read` hands it over (photoNamed,
 * paintingNamed: lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 * One that isn't in FILES comes without its file, for its words alone: who asks has a cut of its own.
 */
export function picture(name) {
  const { file, focus, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`] ?? {};
  const [x, y] = focus?.split(' ') ?? [];
  return { name, src, width, height, ...about, ...(focus && { focus: { x, y } }) };
}
