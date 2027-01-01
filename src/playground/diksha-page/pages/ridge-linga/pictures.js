import pillar from '/assets/paintings/golden-pillar-slate.webp';
import light from './light.webp';
import linga from './linga-1672.webp';
import lingaLarge from './linga-2880.webp';
import moon from './moon.webp';

const at = (file) => file.src ?? file;

/* The pictures of LingaLight, all made from the site's own paintings and the moon of the beginning (paint/linga.py) */
export const PILLAR = { src: at(pillar), width: 1672, height: 941 };
/** The same without its mountains, point by point. */
export const LIGHT = { src: at(light), width: 1672, height: 941 };
export const LINGA = { src: at(linga), srcSet: `${at(linga)} 1672w, ${at(lingaLarge)} 2880w`, width: 1672, height: 941 };
export const NEW_MOON = { src: at(moon), width: 320, height: 320 };
