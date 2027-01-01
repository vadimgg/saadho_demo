import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  [
    '/assets/photos/{gurudev-silent-night,gurudev-speaking,garden-satsang}.jpg',
    '/assets/photos/sangha/tilak.jpg',
    '/assets/photos/glimpses/{offering,swayambhu}.jpg',
    '/assets/paintings/{misty-mountains,linga-no-ring,shiva-shakti-linga,golden-pillar-slate}.webp',
  ],
  { eager: true, import: 'default' },
);

/**
 * An image by its name in assets/images.yaml, as the site's sections take it (photoNamed, paintingNamed: lib/images.js; the playground has the one file); a page may
 * frame it otherwise (`position`, `positionNarrow`, `focus`). Photographs are placeholders where a better one is named.
 */
export function pictureOf(name, framing) {
  const { file, focus, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  const [x, y] = focus?.split(' ') ?? [];
  return { name, src, width, height, ...about, ...(focus && { focus: { x, y } }), ...framing };
}

/** Gurudev's photograph of "The Guru knows": `eyes` is the point between his eyes, `face` how wide his face is, both as shares of the picture (DkGaze). */
export const GAZE = { ...pictureOf('garden-satsang'), eyes: { x: 0.5875, y: 0.3425 }, face: 0.113 };

/** The pillar of light on slate, lying a little lower than its own focus has it: its light begins under the last words, not in them. */
export const PILLAR = pictureOf('golden-pillar-slate', { focus: { x: '50%', y: '47%' } });
