import face from './moon-face.webp';
import faceLarge from './moon-face-large.webp';
import broken from './moonlit-clouds.webp';
import thin from './thin-clouds.webp';
import range from './night-range.webp';

/*
  The pictures of DkMoon, and where they are from. How each was made is in paint/.

    moon-face, moon-face-large     NASA's Scientific Visualization Studio, CGI Moon Kit, https://svs.gsfc.nasa.gov/4720: free for any use; they ask to be named as the source
    moonlit-clouds, thin-clouds    a photograph, https://pxhere.com/en/photo/1019350, CC0 (public domain): free for any use, nobody need be named
    night-range                    our own misty-mountains, by night
*/
const at = (file) => file.src ?? file;

/** The moon's true face, full, north up, transparent round it: the disc is 94% of the picture's width. The browser takes the larger only where the moon is drawn large. */
export const MOON_FACE = { src: at(face), srcSet: `${at(face)} 900w, ${at(faceLarge)} 1800w`, width: 900, height: 900 };

/** A photograph's clouds, lit by the moon behind them. `focus`: where the moon stands in it, so that the dark bank of cloud passes before its foot. */
export const MOONLIT_CLOUDS = { src: at(broken), width: 2000, height: 1500, focus: { x: '49%', y: '60%' } };

/** Two ribbons of thin cloud, twice as wide as high: how thick they are, not how they look. */
const THIN_CLOUDS = { src: at(thin) };

/** The mountains of the Path by night, with no sky over them. `peak`: how far down the picture the highest of them is. */
export const NIGHT_RANGE = { src: at(range), width: 1600, height: 900, peak: 0.446 };

/*
  The skies the moon comes up in. Lengths are in widths of the moon.
    behind   the picture of clouds on the page, behind the moon; its dark bank passes before the moon's foot
    veils    instead: thin clouds, drawn with the light alone. x, y: their middle from the moon's; w: how wide
    thick    how much of the moon's light the thin cloud before it takes
    glow     how much light there is round the moon;  ring: 1, a high veil: one breath of warm light instead, gone before it reaches the words
    silver   0 ivory, 1 silver white;  round: how much darker it is to its left limb
    lower    how much lower it comes from
*/
const plain = { thick: 0.58, glow: 1, ring: 0, silver: 0, round: 0, lower: 0 };
export const SKIES = {
  broken: { ...plain, behind: MOONLIT_CLOUDS },
  clear: { ...plain, veils: { ...THIN_CLOUDS, x: -0.36, y: 0.16, w: 1.5 }, thick: 0.74, glow: 0.38, silver: 0.75, round: 0.5, lower: 0.05 },
  range: { ...plain, veils: { ...THIN_CLOUDS, x: 0.1, y: 0.02, w: 3.4 }, thick: 0.62, glow: 0.8, silver: 0.4, lower: 2.7 },
  ring: { ...plain, veils: { ...THIN_CLOUDS, x: -0.05, y: 0.06, w: 3.2 }, thick: 0.28, glow: 0.55, ring: 1, silver: 0.3 },
};
/** A sky with another picture of clouds. */
export const skyWith = (behind) => ({ ...plain, behind });
