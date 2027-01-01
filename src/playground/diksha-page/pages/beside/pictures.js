import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';
import linga from './earth-linga.webp';
import tripundra from './earth-tripundra.webp';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/{garden-satsang,pouring-wide}.jpg', '/assets/photos/sangha/greeting.jpg', '/assets/paintings/{misty-mountains,linga-no-ring}.webp'], { eager: true, import: 'default' });

/** A picture by its name in assets/images.yaml, as the site's components take it: the playground has the one file. */
function picture(name, more) {
  const { file, focus, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  const [x, y] = focus?.split(' ') ?? [];
  return { name, src, width, height, ...about, ...(focus && { focus: { x, y } }), ...more };
}

/** A painting of this page's own, on the earth's brown, and where its light is. */
const own = ({ src, width, height }, x, y) => ({ src, width, height, focus: { x, y } });

/* The photographs hold a place: what should be seen there is in the design's own list (“Photographs wanted”) */
/** The first screen: he turns to somebody beside him, and smiles. */
export const GARDEN = picture('garden-satsang', { position: '50% 22%', positionNarrow: '62% 20%' });
export const GREETING = picture('sangha-greeting', { position: '50% 38%' });
/** Better another: this is an offering, which is Mahashivratri's. */
export const LAMPLIGHT = picture('pouring-wide', { position: '88% 20%', positionNarrow: '76% 20%' });
export const MOUNTAINS = picture('misty-mountains');
export const LINGA = picture('linga-no-ring');
/** The three lines in brown mist. */
export const TRIPUNDRA = own(tripundra, '50%', '22%');
/** The Linga in amber light, without the gold ring it was painted with (paint/ring.py). */
export const AMBER_LINGA = own(linga, '50%', '52%');
