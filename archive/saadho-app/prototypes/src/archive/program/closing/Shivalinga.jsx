import { useId } from 'react';
import { cx } from '../../../lib/cx.js';
import './shivalinga.css';

/**
 * A Shivalinga painted in watercolour by the browser, in SVG (as WatercolorWaves paints its
 * waves): a rounded stone standing in a pool of gold, a thin ring of gold light behind it.
 * The stone is a warm umber, mottled where the pigment settled,
 * lit from the upper left and darker where it turns away; across it the tripundra, three
 * bands of ash, and down through them one stroke of sindoor. The pool is laid in loose
 * strokes along the ground, deepest under the stone, its ends running out into the paper.
 *
 * Each part is a flat shape the filters turn into paint: its edge wanders (a slow noise
 * displaces it), pigment gathers at the edge into a darker rim, settles unevenly, and
 * granulates on the paper's tooth. The pool's strokes glaze one another (multiply).
 *
 * lit: left out, it simply stands painted. true / false lets the parent paint it in: the
 *      pool spreads, the stone settles into it, its marks are put on, the ring comes up.
 * Decorative: the words beside it say what it is for.
 */
export function Shivalinga({ lit, className }) {
  const id = `linga-${useId().replace(/[^\w-]/g, '')}`;
  const url = (name) => `url(#${id}-${name})`;
  return (
    <svg
      className={cx('shivalinga', lit !== undefined && 'shivalinga--paint', lit && 'is-lit', className)}
      viewBox="0 0 260 160"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* The ring: gold, strongest at its crown, thinning out as it comes down either side */}
        <linearGradient id={`${id}-halo-tone`} gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="81">
          <stop offset="0" className="shivalinga__ring" stopOpacity="0.85" />
          <stop offset="0.55" className="shivalinga__ring" stopOpacity="0.7" />
          <stop offset="0.85" className="shivalinga__ring" stopOpacity="0.35" />
          <stop offset="1" className="shivalinga__ring" stopOpacity="0" />
        </linearGradient>
        {/* The stone's body: lit high on its crown, deepening to its edges */}
        <radialGradient id={`${id}-stone-tone`} cx="0.5" cy="0.3" r="0.75">
          <stop offset="0" className="shivalinga__stone-light" />
          <stop offset="0.2" className="shivalinga__stone-light" />
          <stop offset="0.62" className="shivalinga__stone-body" />
          <stop offset="1" className="shivalinga__stone-dark" />
        </radialGradient>
        {/* Its turn: shade gathering down the side away from the light, a little on the near side */}
        <linearGradient id={`${id}-stone-turn`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" className="shivalinga__stone-shade" stopOpacity="0.32" />
          <stop offset="0.22" className="shivalinga__stone-shade" stopOpacity="0" />
          <stop offset="0.6" className="shivalinga__stone-shade" stopOpacity="0" />
          <stop offset="1" className="shivalinga__stone-shade" stopOpacity="0.38" />
        </linearGradient>
        {/* and down to its foot, where it sits in the pool */}
        <linearGradient id={`${id}-stone-foot`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="shivalinga__stone-light" stopOpacity="0.3" />
          <stop offset="0.3" className="shivalinga__stone-light" stopOpacity="0" />
          <stop offset="0.72" className="shivalinga__stone-shade" stopOpacity="0" />
          <stop offset="1" className="shivalinga__stone-shade" stopOpacity="0.42" />
        </linearGradient>
        {/* The sindoor: brightest where the brush first touched */}
        <linearGradient id={`${id}-tilak-tone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="shivalinga__sindoor-light" />
          <stop offset="0.45" className="shivalinga__sindoor" />
          <stop offset="1" className="shivalinga__sindoor-deep" />
        </linearGradient>
        {/* The ash: chalkier in the middle of each band, warmer where it thins at the ends */}
        <linearGradient id={`${id}-ash-tone`} gradientUnits="userSpaceOnUse" x1="108" y1="0" x2="151" y2="0">
          <stop offset="0" className="shivalinga__ash-warm" stopOpacity="0.6" />
          <stop offset="0.3" className="shivalinga__ash" stopOpacity="0.9" />
          <stop offset="0.7" className="shivalinga__ash" stopOpacity="0.85" />
          <stop offset="1" className="shivalinga__ash-warm" stopOpacity="0.55" />
        </linearGradient>

        <clipPath id={`${id}-stone-clip`}>
          <path d={STONE} />
        </clipPath>

        {/* Where the pigment settled in the stone: darker patches, and paler ones */}
        <Settling id={`${id}-settle-light`} seed={11} frequency="0.04 0.06" at={0.49} contrast={8} tone="shivalinga__stone-light" />
        <Settling id={`${id}-settle-gold`} seed={17} frequency="0.05 0.11" at={0.53} contrast={7} tone="shivalinga__stone-gold" />
        <Settling id={`${id}-settle-dark`} seed={3} frequency="0.055" at={0.55} contrast={9} tone="shivalinga__stone-dark" />
        <Settling id={`${id}-settle-grain`} seed={23} frequency="0.45" at={0.56} contrast={12} tone="shivalinga__stone-dark" />

        <Water id={`${id}-pool-water`} seed={5} wander={[7.5, '0.018 0.14']} hold={0.95} rim={0.55} clouds={[0.035, 0.5]} tooth={0.15} />
        <Water id={`${id}-stone-water`} seed={8} wander={[4.2, '0.04']} hold={1} rim={0.2} clouds={[0.08, 0.25]} tooth={0.06} />
        <Water id={`${id}-ash-water`} seed={2} wander={[2.4, '0.04 0.3']} hold={1} rim={0.1} clouds={['0.025 0.5', 1]} tooth={0.1} soften={0.75} />
        <Water id={`${id}-tilak-water`} seed={4} wander={[1.4, '0.09']} hold={0.9} rim={0.5} clouds={[0.1, 0.3]} tooth={0.15} />
        <Water id={`${id}-halo-water`} seed={6} wander={[1.2, '0.06']} hold={0.95} rim={0} clouds={[0.04, 0.6]} tooth={0.25} soften={0.4} />
      </defs>

      {/* The ring of light behind it */}
      <g className="shivalinga__halo">
        <path d={HALO} fill={url('halo-tone')} filter={url('halo-water')} />
      </g>

      {/* The pool of gold it stands in */}
      <g className="shivalinga__pool" filter={url('pool-water')}>
        {POOL.map(([x, y, rx, ry, strength, tone], i) => (
          <path key={i} className={`shivalinga__wash shivalinga__wash--${tone}`} d={stroke(x, y, rx, ry)} fillOpacity={strength} />
        ))}
      </g>

      {/* The stone */}
      <g className="shivalinga__stone">
        <g filter={url('stone-water')}>
          <path d={STONE} fill={url('stone-tone')} />
          <g clipPath={url('stone-clip')}>
            <rect x="92" y="34" width="76" height="96" filter={url('settle-light')} opacity="0.9" />
            <rect x="92" y="34" width="76" height="96" filter={url('settle-gold')} opacity="0.4" />
            <rect x="92" y="34" width="76" height="96" filter={url('settle-dark')} opacity="0.55" />
            <rect x="92" y="34" width="76" height="96" filter={url('settle-grain')} opacity="0.35" />
            <path d={STONE} fill={url('stone-turn')} />
            <path d={STONE} fill={url('stone-foot')} />
            {/* Pigment pooled along its edge as the wash dried */}
            <path className="shivalinga__stone-edge" d={STONE} />
          </g>
        </g>

        {/* Its marks: the three bands of ash, and the sindoor down through them */}
        <g className="shivalinga__marks" clipPath={url('stone-clip')}>
          <g filter={url('ash-water')}>
            {BANDS.map((d, i) => (
              <path key={i} className="shivalinga__band" d={d} stroke={url('ash-tone')} />
            ))}
          </g>
          <path d={TILAK} fill={url('tilak-tone')} filter={url('tilak-water')} />
        </g>
      </g>

      <g className="shivalinga__foot" filter={url('pool-water')}>
        <path className={`shivalinga__wash shivalinga__wash--${FOOT[5]}`} d={stroke(...FOOT)} fillOpacity={FOOT[4]} />
      </g>
    </svg>
  );
}

// Drawn in a 260 × 160 sheet, the stone's axis at x 130.

// The stone: upright and rounded, its crown a touch right of its middle, its near side bulging
// low and its far side falling straighter, its edge a little lumpy as a stone's is
const STONE =
  'M100 124.5 C97.5 117 97 106 98.6 98 C99.8 90 101.5 82 104 73 C106 65 108.5 56 112.5 49.5 ' +
  'C115.5 44.5 120 40 126 38.6 C129.5 37.6 132 37.4 134.5 37.6 C139 37.4 144.5 39.2 147.5 42 ' +
  'C151.5 45.5 154.5 51 156 56.5 C158.5 64 160.3 74 161.2 84 C162.2 96 162.6 110 162.4 124 ' +
  'C150 127.2 113 127.4 100 124.5 Z';

// The tripundra: three bands of ash across its middle, sagging a touch as they go round it
const BANDS = [
  'M111.5 71 Q130 72.6 148.5 70.6',
  'M110 81.5 Q130 83.2 149 81.2',
  'M112 92 Q130 93.6 148.5 91.8',
];

// The sindoor: one stroke down through the bands, broad where it began, drawn to a point
const TILAK =
  'M126.2 64.6 C127.7 63.4 130.6 63.4 132 64.6 C132.9 72 131.9 88 130 103.5 C129.4 105 128.4 105 128 103.5 ' +
  'C126.6 92 125.4 74 126.2 64.6 Z';

// The ring: a fine crescent between two circles, thickest at its crown, open below where the
// stone stands in the pool
const HALO = 'M65.7 80 A64.8 64.8 0 1 1 194.8 74 L193.87 74.57 A63.9 63.9 0 1 0 66.59 80.5 Z';

// The pool's strokes, laid along the ground: [x, y, half-length, half-depth, strength, tone].
// A broad pale wash first, then gold strokes over it, thin ochre ones where it pooled as it
// dried, and the deepest under the stone
const POOL = [
  [130, 134, 106, 13, 0.42, 'pale'],
  [70, 131, 56, 7, 0.35, 'pale'],
  [192, 132, 56, 7, 0.35, 'pale'],
  [80, 124.5, 50, 5, 0.89, 'gold'],
  [186, 127, 54, 5.2, 0.83, 'gold'],
  [128, 131, 60, 7, 0.92, 'gold'],
  [66, 137, 46, 4.6, 0.59, 'gold'],
  [192, 135, 50, 4.2, 0.71, 'gold'],
  [134, 144, 76, 5, 0.53, 'gold'],
  [118, 150.5, 52, 2.8, 0.41, 'gold'],
  [60, 113.5, 28, 2, 0.59, 'gold'],
  [198, 119.5, 26, 2, 0.54, 'gold'],
  [34, 129, 20, 2.4, 0.59, 'gold'],
  [230, 131, 20, 2.4, 0.59, 'gold'],
  [88, 128, 34, 2.4, 0.85, 'ochre'],
  [196, 126, 30, 1.6, 0.7, 'ochre'],
  [152, 139.5, 42, 2, 0.7, 'ochre'],
  [72, 140.5, 30, 1.8, 0.65, 'ochre'],
  [110, 146, 36, 1.6, 0.55, 'ochre'],
  [178, 131.5, 40, 2.4, 0.8, 'deep'],
  [130, 127, 40, 4.6, 0.75, 'deep'],
  [168, 130, 22, 2, 0.7, 'deep'],
  [96, 132.5, 26, 1.6, 0.6, 'deep'],
  [100, 126.8, 14, 2, 0.7, 'deep'],
  [162, 127.2, 14, 2, 0.7, 'deep'],
];

// And one stroke laid back over the stone's foot, so it stands in the pool rather than on it
const FOOT = [130, 125.4, 38, 1.6, 0.5, 'gold'];

/** One stroke of the brush along the ground: long, full in the middle, running out to points. */
function stroke(x, y, rx, ry) {
  const k = ry * 1.35;
  return (
    `M${x - rx} ${y} C${x - rx * 0.55} ${y - k} ${x + rx * 0.45} ${y - k} ${x + rx} ${y + ry * 0.1} ` +
    `C${x + rx * 0.5} ${y + k} ${x - rx * 0.5} ${y + k} ${x - rx} ${y} Z`
  );
}

/**
 * What water does to a flat shape as it dries (as WatercolorWaves' wash): its edge wanders,
 * the pigment thins towards its middle (`hold` of it left) and gathers into a darker rim
 * (`rim`), settles in clouds (`clouds`: the noise's frequency and how much it varies), and
 * granulates on the paper's tooth (`tooth`, how much the fine noise takes).
 */
function Water({ id, seed, wander: [scale, frequency], hold, rim, clouds, tooth = 0.35, soften = 0.5 }) {
  const [cloudFrequency, cloudDepth] = clouds;
  return (
    <filter id={id} x="-15%" y="-25%" width="130%" height="150%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={frequency} numOctaves="3" seed={seed} result="slope" />
      <feDisplacementMap in="SourceGraphic" in2="slope" scale={scale} xChannelSelector="R" yChannelSelector="G" result="wet" />
      <feGaussianBlur in="wet" stdDeviation={soften} result="shape" />
      <feGaussianBlur in="shape" stdDeviation="6" result="middle" />
      <feComposite in="shape" in2="middle" operator="arithmetic" k2="1" k3={hold - 1} result="body" />
      <feGaussianBlur in="shape" stdDeviation="1.4" result="near" />
      <feComposite in="shape" in2="near" operator="arithmetic" k2={1.5 * rim} k3={-1.5 * rim} result="rim" />
      <feTurbulence type="fractalNoise" baseFrequency={cloudFrequency} numOctaves="3" seed={seed + 13} result="cloudNoise" />
      <feColorMatrix
        in="cloudNoise"
        type="matrix"
        values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${cloudDepth} 0 0 0 ${1 - cloudDepth / 2}`}
        result="clouds"
      />
      <feComposite in="body" in2="clouds" operator="in" result="settled" />
      <feMerge result="paint">
        <feMergeNode in="settled" />
        <feMergeNode in="rim" />
      </feMerge>
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed={seed + 2} result="toothNoise" />
      <feColorMatrix
        in="toothNoise"
        type="matrix"
        values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${tooth * 3} 0 0 0 ${1 - tooth * 1.5}`}
        result="tooth"
      />
      <feComposite in="paint" in2="tooth" operator="in" />
    </filter>
  );
}

/**
 * Where pigment settled inside a wash: a noise, kept only where it rises above `at`, and
 * coming in over `1 / contrast` of its range (so a high contrast gives crisp specks), in the
 * given tone (a class that sets the flood colour).
 */
function Settling({ id, seed, frequency, at, contrast = 3.6, tone }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={frequency} numOctaves="4" seed={seed} result="noise" />
      <feColorMatrix in="noise" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${contrast} 0 0 0 ${-contrast * at}`} result="patches" />
      <feFlood className={tone} result="ink" />
      <feComposite in="ink" in2="patches" operator="in" />
    </filter>
  );
}
