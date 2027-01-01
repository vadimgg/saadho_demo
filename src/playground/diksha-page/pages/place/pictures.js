import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/pouring-wide.jpg', '/assets/photos/sangha/open-arms.jpg', '/assets/paintings/{misty-mountains,dawn-clouds,linga-no-ring}.webp'],
  { eager: true, import: 'default' },
);

/** A picture by its name in assets/images.yaml, as the site's components take it (photoNamed, paintingNamed): the playground has the one file. */
function picture(name) {
  const { file, focus, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  const [x, y] = focus?.split(' ') ?? [];
  return { name, src, width, height, ...about, ...(focus && { focus: { x, y } }) };
}

/* Photographs are placeholders. Wanted for the first screen: Gurudev seated on the ground by lamplight, a few people before him seen from behind and a gap between them (here he pours
   at the abhishekam, which is Mahashivratri's act; the light and the people in the dark behind him are right); for the welcome: the Sangha making room for somebody */
export const POURING = { ...picture('pouring-wide'), position: '82% 50%', positionNarrow: '74% 50%' };
export const WELCOME = { ...picture('sangha-open-arms'), position: '40% 42%' };
export const MOUNTAINS = picture('misty-mountains');
export const DAWN = picture('dawn-clouds');
export const LINGA = picture('linga-no-ring');
