import './dk-crossing.css';

/**
 * The passage from day to night, or from night to day, as a strip between two sections: one ground softly becomes the other, through a little warm light,
 * with no band and no line where it begins or ends. Put it in a `.page-part` of its own between the two sections. Decorative.
 *
 * from:   the ground of the section above: 'paper', 'sand' or 'slate' (the page's night, --night-painted)
 * to:     the ground of the section under it, the same three; one of the two is the night
 * tone:   the light it passes through: 'clay' (default, the evening's), 'gold' (the morning's), 'dusk' (a long evening: apricot, rose and a grey violet), 'stone'
 *         (the mist between range and day, a grey like stone) or 'plain' (none: one ground straight into the other)
 * height: how high the strip is: a number of pixels or any CSS length. Left out: by the width of the screen, and by its tone: 12 to 26rem, 'dusk' 16 to 29rem, 'stone' 12.5 to 20rem
 *
 * The sections on either side keep half of their padding next to it: the strip is the breath between them.
 */
export function DkCrossing({ from = 'paper', to = 'slate', tone = 'clay', height }) {
  return (
    <div
      className={`dk-crossing dk-crossing--${tone} dk-crossing--from-${from} dk-crossing--to-${to}`}
      style={height === undefined ? undefined : { '--dk-crossing-h': typeof height === 'number' ? `${height}px` : height }}
      aria-hidden="true"
    />
  );
}
