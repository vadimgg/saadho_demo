import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/gurudev-by-lamplight.jpg', '/assets/photos/sangha/open-arms.jpg', '/assets/paintings/{misty-mountains,dawn-clouds,linga-no-ring}.webp'],
  { eager: true, import: 'default' },
);

/** A picture by its name in assets/images.yaml, as the site's components take it (photoNamed, paintingNamed): the playground has the one file. */
function picture(name) {
  const { file, focus, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  const [x, y] = focus?.split(' ') ?? [];
  return { name, src, width, height, ...about, ...(focus && { focus: { x, y } }) };
}

/* Photographs are placeholders. Wanted for the first screen: Gurudev seated on the ground by lamplight, a few people before him seen from behind and a gap between them; for the
   welcome: the Sangha making room for somebody */
export const LAMPLIGHT = { ...picture('gurudev-by-lamplight'), positionNarrow: '47% 0%' };
export const WELCOME = { ...picture('sangha-open-arms'), position: '40% 42%' };
export const MOUNTAINS = picture('misty-mountains');
export const DAWN = picture('dawn-clouds');
export const LINGA = picture('linga-no-ring');
