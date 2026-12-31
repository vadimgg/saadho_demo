import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/gurudev-silent-night.jpg', '/assets/paintings/{moon-face,night-clouds,moonless-sky,moon-gibbous,moon-half,moon-thin,moon-dark,moon-full,misty-mountains,shiva-shakti-linga,linga-no-ring}.webp', '/assets/paintings/tripundra-mist-dusk.png'],
  { eager: true, import: 'default' },
);

/** A picture by its name in assets/images.yaml, as the site's components take it (photoNamed, paintingNamed): the playground has the one file. */
function picture(name) {
  const { file, focus, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  const [x, y] = focus?.split(' ') ?? [];
  return { name, src, width, height, ...about, ...(focus && { focus: { x, y } }) };
}

export const SILENT = picture('gurudev-silent-night');
/** Storm clouds, gold where something shines behind them. There it is three lines; here the full moon stands before them. */
export const LIT_CLOUDS = picture('tripundra-mist-dusk');
export const MOONLESS = picture('moonless-sky');
export const NIGHT_CLOUDS = picture('night-clouds');
export const MOON_FACE = picture('moon-face');
export const MOUNTAINS = picture('misty-mountains');
export const SHIVA_SHAKTI = picture('shiva-shakti-linga');
export const LINGA = picture('linga-no-ring');
/** The moon at its hours, standing still: where nothing is drawn, and in the window. */
export const MOONS = {
  full: picture('moon-full'),
  gibbous: picture('moon-gibbous'),
  half: picture('moon-half'),
  thin: picture('moon-thin'),
  dark: picture('moon-dark'),
};
