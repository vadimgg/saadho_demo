import { useMemo } from 'react';
import { cx } from '#lib/cx.js';
import './gold-dust.css';

/**
 * Gold dust in a light: a few specks scattered round what it lights, each drifting slowly up
 * and glinting as it passes, like dust in a lamp's beam. It lies over what its parent holds
 * (a gold icon), mostly round its edges and above it, thinning toward its foot; the parent is
 * positioned and sizes the field with --dust-w and --dust-h on itself (gold-dust.css).
 *
 * lit:   whether it has come up; its specks drift only while it is.
 * seed:  which scatter it takes, so neighbours (a row of icons) each have their own and a
 *        scatter is the same on every visit.
 * count: how many specks.
 * Decorative.
 */
export function GoldDust({ lit, seed = 0, count = 14, className }) {
  const motes = useMemo(() => scatter(seed, count), [seed, count]);
  return (
    <span className={cx('gold-dust', lit && 'is-lit', className)} aria-hidden="true">
      {motes.map((style, i) => (
        <span key={i} className="gold-dust__mote" style={style} />
      ))}
    </span>
  );
}

/* Where each speck sits, how large and bright it is, and its drift: on a ring round the
   field's middle (rarely at its heart, where the icon is), squeezed below, where the icon
   stands on its ground. Sizes are px; places are shares of the field; each life starts part
   way through, so the specks are never in step. Rounded, so the built
   page and the browser, whose sines differ in the last places, write the same. */
function scatter(seed, count) {
  const random = mulberry32(seed * 7919 + 1);
  return Array.from({ length: count }, () => {
    const angle = random() * Math.PI * 2;
    const reach = 0.55 + 0.45 * Math.sqrt(random());
    const below = Math.sin(angle) > 0;
    const life = 8 + random() * 7;
    return {
      '--x': `${(50 + 50 * reach * Math.cos(angle)).toFixed(2)}%`,
      '--y': `${(50 + 50 * reach * Math.sin(angle) * (below ? 0.45 : 1)).toFixed(2)}%`,
      '--size': `${(1 + random() * 1.6).toFixed(2)}px`,
      '--glint': (0.5 + random() * 0.5).toFixed(2),
      '--drift': `${((random() - 0.5) * 16).toFixed(1)}px`,
      '--rise': `${(10 + random() * 18).toFixed(1)}px`,
      '--life': `${life.toFixed(1)}s`,
      '--delay': `${(-random() * life).toFixed(1)}s`,
    };
  });
}

/* A small seeded random number generator, so a scatter is the same on every render */
function mulberry32(a) {
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
