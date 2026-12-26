import { useContext, useId } from 'react';
import { GOLD_MARKS } from '../../assets.js';
import { cx } from '../../lib/cx.js';
import { MARK_SETS, MarkSetContext } from './markSets.js';
import { ORNAMENTS } from './ornaments.js';
import './ornament.css';

/** A traced SVG as an ornament: its viewBox, its size (a marker's is its brush marker's box,
    which the viewBox's own units are fitted to), how it is painted on (from the left, unless
    it says), and what is inside it. */
const ornamentOf = (svg) => {
  const attr = (name) => svg.match(new RegExp(`<svg[^>]*\\s${name}="([^"]+)"`))?.[1];
  return {
    viewBox: attr('viewBox'),
    width: attr('width'),
    height: attr('height'),
    draw: attr('data-draw') ?? 'start',
    inner: svg.replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, ''),
  };
};

// The brush's ornaments, and the client's gold marks beside them: each by its name in its ink,
// and by its name with '-gold' in its leaf
const DRAWINGS = {
  ...ORNAMENTS,
  ...Object.fromEntries(
    Object.entries(GOLD_MARKS).flatMap(([name, { ink, gold }]) => [
      [name, ornamentOf(ink)],
      [`${name}-gold`, ornamentOf(gold)],
    ]),
  ),
};

/**
 * An ornament drawn with the logo's brush (ornaments.js, from saadho-animations): the marks
 * between and around words, never a CSS or SVG hairline.
 *   rule-s, rule-m, rule-l   a sign-off under a closing line, in three lengths (48, 72, 120px)
 *   rule-left, rule-right    the two halves of a divider around an emblem, heavy beside it
 *   dot, drop, flame         markers for lists and separators (the flame is gold)
 *   bead                     a rudraksha bead: strung between rule-left and rule-right, or
 *                            down a line as a mala
 *   tripundra                Shiva's three bands of ash and the bindu, under a poem's title
 *                            (72px); painted on, the bindu is put down after the bands
 *   moon-over-waves,         the client's marks brushed in gold leaf (assets.js GOLD_MARKS,
 *   tripundra-bindu          traced from the paintings, not from saadho-animations), for
 *                            under a title (about 100 × 55px): a moon over two waves, and
 *                            the tripundra broken by the bindu. In ink, or in their leaf
 *                            with '-gold' (moon-over-waves-gold); painted on as the
 *                            tripundra is, the disc put down after the strokes
 *   flame-two-tongues,       the client's markers in gold leaf, each in the box of the
 *   flame-three-tongues,     brush marker it stands in for (the flame's 10 × 14, the bead's
 *   rudraksha-tassel,        10 × 10; the tassel hangs below it): two flames of brushed
 *   rudraksha-faces          tongues, the rudraksha as a ring with its tassel or as its four
 *                            faces. In ink (a flame in the gold), or in their leaf with
 *                            '-gold'; painted on stroke by stroke, a flame's tongues rising
 *                            from their foot, the larger first, a ring drawn round and its
 *                            tassel last, the faces one after another
 *
 * The page's mark set (MarkSetContext, icons/markSets.js) says how a marker is drawn: in the
 * brush's set (the default) a flame is the brush's flame; in another, `name="flame"` draws the
 * set's flame in its place, in the same box. A design names the marker, never the set.
 *
 * name:   which ornament (an unknown name draws nothing)
 * drawn:  left out, it simply stands drawn. true / false lets the parent paint it on: the
 *         brush runs the way it was drawn, or a marker is put down in one touch.
 * stretch: a rule laid along a length the parent measures (a span of days): its width then
 *          follows the parent's CSS while it keeps its own thickness, the brush's taper
 *          drawn out with it. 'down' lays it down a run instead (a thread, a pillar of
 *          light): it fills its parent, a size container (container-type: size) as wide as
 *          the stroke and as tall as the run, and is drawn from the top.
 * It comes at its real size; a parent may size it in CSS (setting its width keeps its
 * proportions, unless stretched). Ink takes the text colour around it; gold is ochre
 * (--ornament-gold), and gold leaf its own tones. Decorative: it says nothing the words don't.
 */
export function Ornament({ name, drawn, stretch, className }) {
  const set = MARK_SETS[useContext(MarkSetContext)];
  // A drawing painted on through masks names them by __ID__: made unique here, so two drawn
  // on one page never share one
  const id = `o${useId().replace(/[^\w-]/g, '')}`;
  const drawing = set?.[name] ?? name;
  const ornament = DRAWINGS[drawing];
  if (!ornament) return null;
  const { viewBox, draw, inner } = ornament;
  const [, , boxWidth, boxHeight] = viewBox.split(' ');
  const { width = boxWidth, height = boxHeight } = ornament;
  return (
    <svg
      className={cx(
        'ornament',
        stretch === 'down' && 'ornament--down',
        drawn !== undefined && 'ornament--paint',
        drawn && 'is-drawn',
        className,
      )}
      viewBox={viewBox}
      width={width}
      height={height}
      preserveAspectRatio={stretch ? 'none' : undefined}
      data-draw={draw}
      data-mark={drawing}
      aria-hidden="true"
      focusable="false"
      // Our own drawings, generated from saadho-animations (scripts/sync-ornaments.mjs), and
      // the client's traced (scripts/trace-gold-marks.py)
      dangerouslySetInnerHTML={{ __html: inner.replaceAll('__ID__', id) }}
    />
  );
}
