import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/{garden-satsang,sangha-bow}.jpg', '/assets/paintings/{shiva-shakti-linga,misty-mountains,linga-no-ring}.webp'], { eager: true, import: 'default' });

/** An image by its name in images.yaml, as the site's sections take it; the page may frame it otherwise. */
export function pictureOf(name, framing) {
  const { file, focus, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  const [x, y] = focus?.split(' ') ?? [];
  return { name, src, width, height, ...about, ...(focus && { focus: { x, y } }), ...framing };
}
