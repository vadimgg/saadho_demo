import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  [
    '/assets/photos/gurudev-{folded-hands,silent}.jpg',
    '/assets/paintings/{misty-mountains,shiva-shakti-face,linga-no-ring}.webp',
  ],
  { eager: true, import: 'default' },
);

/**
 * A picture by its name in assets/images.yaml, as the sections take it. On the site a section's `read` hands it over (photoNamed and paintingNamed,
 * lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 */
function picture(name) {
  const { file, focus, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  const [x, y] = focus?.split(' ') ?? [];
  return { name, src, width, height, ...about, ...(focus && { focus: { x, y } }) };
}

/** Gurudev with folded hands; behind him, at the left, a disciple with hers folded too. */
export const FOLDED_HANDS = { ...picture('gurudev-folded-hands'), position: '50% 100%', positionNarrow: '44% 0%', lift: 0.06, liftNarrow: 0 };

/** Framed by the part it stands in (vow-guru.css). */
export const SILENT = { ...picture('gurudev-silent'), position: 'var(--silent-at)' };
export const MOUNTAINS = picture('misty-mountains');
export const FACE = picture('shiva-shakti-face');
export const LINGA = picture('linga-no-ring');
