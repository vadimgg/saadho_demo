import { useId, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { SectionCta } from '#sections/parts/SectionCta.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { ProcessFigure } from '#sections/Process/ProcessFigure.jsx';
import threadInk from '#studies/assets/marks/thread-1-ink.svg?url';
import threadGoldInk from '#studies/assets/marks/thread-2-ink.svg?url';
import threadDryInk from '#studies/assets/marks/thread-3-ink.svg?url';
import threadFadingInk from '#studies/assets/marks/thread-4-ink.svg?url';
import { strokesOf, usePathLegs } from './usePathLegs.js';
import './process-path.css';

// The most steps that stand side by side where there is room: past it, a column of them would
// be too narrow for a step's title to read in two or three lines, and the way stays a column
const ROW_MOST = 4;

/* The points the way passes through, in order: each step's waypoint, and before the arrival
   the bend where the way turns in to it (shown in a column only). Two places to a step */
const turnAt = (i) => 2 * i;
const pinAt = (i) => 2 * i + 1;

/* The client's painted threads the way may be drawn with (program/marks, traced in ink by
   scripts/trace-night-flow-marks.py from the night's flow's sheet of them), by its `stroke` */
const THREADS = { thread: threadInk, gold: threadGoldInk, dry: threadDryInk, fading: threadFadingInk };

/**
 * Process as the path to the ashram: the steps are waypoints on one way up through the
 * foothills, from the wish to come to the arrival, as a shanshui scroll leads a small path up
 * through the hills to the temple whose lamp is the end of the journey (Fan Kuan's Travelers
 * among Mountains and Streams), and as Hiroshige's Tōkaidō is told station by station along
 * its road. Each step is a waypoint, a dab of the brush, and the way from one to the next is
 * one thread of it, tapering at both ends: the client's painted thread, the night's flow's
 * own, in the page's warm ink, stretched along the measured leg (usePathLegs). The last step
 * is the arrival: its flame, the ashram's lamp, lit in a lamp's light on the summit of a low
 * range of foothills washed in the page's own colours, quiet, as the painted footer's valley
 * is the place the path leads to.
 *
 * On a phone the way winds down beside the words, each waypoint swaying a little aside from
 * the last, then turns in and climbs to the arrival, centred under it with the hills behind.
 * Where there is room for the steps side by side (a few of them), the way runs over their
 * columns left to right, rising and dipping along the ridge, and climbs at the end to the lamp
 * on the summit.
 *
 * The way is drawn on as the reader comes down: each leg as it rises to be read (each step's
 * own place in a column, in order along a row), its waypoint put down as the stroke reaches
 * it, and last the lamp comes up. Scroll-driven where the browser can, so the way keeps pace
 * with the reader and never makes them wait; elsewhere walked once, in turn, as the steps come
 * into view. The words are always there to be read. Same props as the kind's content (src/sections/Process/process.js, `read`); a step's
 * `icon` stands in its waypoint's place, larger.
 * Reduced motion: nothing travels; each leg fades in where it would be drawn.
 *
 * arrival: where the last step stands.
 *          'summit' (the default): as above, its lamp on the summit of the foothills, centred
 *            under the way in a column.
 *          'waypoint': by the way as the others are, its flame in a waypoint's place and the way
 *            ending in it, lit in a small pool of its light; no hills, so the arrival is the
 *            flame alone and the section stays quiet (path-left).
 *          'card': the same, the last step laid on a soft card of the paper, the way coming
 *            into it to end at the flame (path-card).
 * marks:   'dots' (the default): a dab at each waypoint, the flame at the arrival.
 *          'kindling': each step's mark its own, the light growing toward the lamp: a dab at
 *            the first, the brush's drop at each after it, warmer, the flame at the arrival,
 *            the way warming from the ink toward the flame's gold as it nears it
 *            (path-kindling).
 * ground:  lays the section's `backdrop` (the content's: a very pale painting, the misty
 *          Himalaya) along its foot from edge to edge (Section's `foot`), the way and the
 *          steps over its sky and peaks (path-misty). Without a backdrop there is none.
 * stroke:  what the way is drawn with (THREADS).
 *          'thread' (the default): the client's copper thread, the one the night's flow
 *            hangs its moments on, in a warm umber ink, even and calm.
 *          'gold': the brighter gold thread, in the gold a line is written in on the paper
 *            (path-misty-gold).
 *          'dry': the dry, broken thread, the paper showing through where the brush ran dry
 *            (path-misty-dry).
 *          'fading': the thread that fades toward its foot, each leg setting out full from
 *            its waypoint and thinning as it nears the next, as a brush runs out of ink
 *            (path-misty-fading).
 *          'line': the brush's thin rule, a few even strokes to a leg, as the way was first
 *            drawn, kept for comparison (path-misty-line).
 * weight:  how heavy a thread is drawn (the line keeps its own).
 *          'thin' (the default): about three fifths of the painted thread across, laid twice
 *            over itself so its dry streaks and its taper stay clear rather than blur into a
 *            hairline.
 *          'fine': about half, laid the same way (path-misty-fine).
 *          'full': as heavy as it is painted, as the way was first drawn in it
 *            (path-misty-full).
 * Figure:  what sets a step's figure (prices.js).
 */
export function ProcessPath({ id, eyebrow, title, titleEm, intro, steps, cta, note, backdrop, arrival = 'summit', marks = 'dots', ground = false, stroke = 'thread', weight = 'thin', Figure = ProcessFigure }) {
  const list = useRef(null);
  const points = useRef([]);
  const legs = usePathLegs(list, points, pinAt(steps.length - 1) + 1);
  // Where the scroll can't drive the walk, it is walked once the way is in view
  const seen = useInView(list, 0.2);
  const last = steps.length - 1;
  const summit = arrival === 'summit';
  const point = (k) => (el) => (points.current[k] = el);
  const markOf = (i) => (i === last ? 'flame' : marks === 'kindling' && i > 0 ? 'drop' : 'dot');
  const thread = THREADS[stroke];
  return (
    <Section
      id={id}
      column={false}
      foot={ground ? backdrop : undefined}
      className={cx(
        'process-path',
        !summit && 'process-path--waypoint',
        arrival === 'card' && 'process-path--card',
        marks === 'kindling' && 'process-path--kindling',
        ground && backdrop && 'process-path--ground',
        thread ? 'process-path--thread' : 'process-path--line',
        stroke === 'gold' && 'process-path--gold',
        thread && weight === 'thin' && 'process-path--thin',
        thread && weight === 'fine' && 'process-path--fine',
      )}
    >
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" />
      <div className="process-path__frame">
        <ol
          ref={list}
          className={cx(
            'process-path__steps',
            steps.length <= ROW_MOST && 'process-path__steps--row',
            steps.some((s) => s.icon) && 'process-path__steps--icons',
            seen && 'is-seen',
          )}
          style={{ '--legs': Math.max(1, last), ...(thread && { '--thread': `url("${thread}")` }) }}
        >
          {steps.map((s, i) => {
            const arrives = i === last;
            const climbs = arrives && summit;
            return (
              <li
                key={i}
                className={cx(
                  'process-path__step',
                  arrives && 'process-path__step--arrival',
                  climbs && 'process-path__step--summit',
                  climbs && i > 0 && 'process-path__step--turn',
                  s.icon ? 'process-path__step--icon' : markOf(i) === 'drop' && 'process-path__step--drop',
                )}
                style={{ '--i': i }}
              >
                <span className="process-path__spot" aria-hidden="true">
                  {climbs && i > 0 && (
                    <span ref={point(turnAt(i))} className="process-path__turn">
                      <Leg leg={legs[turnAt(i)]} side={i % 2 ? -1 : 1} thread={Boolean(thread)} />
                    </span>
                  )}
                  <span ref={point(pinAt(i))} className="process-path__pin">
                    {climbs && <Foothills />}
                    <Leg leg={legs[pinAt(i)]} side={i % 2 ? 1 : -1} thread={Boolean(thread)} />
                    {arrives && (
                      <span className="process-path__lamp">
                        <Lamplight lit />
                      </span>
                    )}
                    {s.icon ? (
                      <img className="process-path__marker process-path__icon" src={s.icon} alt="" decoding="async" />
                    ) : (
                      <Ornament className="process-path__marker" name={markOf(i)} />
                    )}
                  </span>
                </span>
                {s.label && <p className="process-path__label t-label">{s.label}</p>}
                <h3 className="process-path__title t-heading">{s.title}</h3>
                {(s.text || s.figure) && (
                  <div className="process-path__text">
                    {s.text && <p className="t-body">{s.text}</p>}
                    {s.figure && <Figure figure={s.figure} />}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="process-path__note t-body-s">{note}</p>}
    </Section>
  );
}

/** The way into a point from the one before it, once measured, along a gentle curve to one
    `side`, as a path follows the ground (strokesOf): one `thread` of the brush laid in pieces,
    each showing its own stretch of it, or a few strokes of the brush's rule end to end. */
function Leg({ leg, side, thread }) {
  if (!leg) return null;
  const strokes = strokesOf(leg, side, thread);
  const end = strokes.at(-1);
  return (
    <span
      className="process-path__leg"
      style={{
        '--rise': `${leg.rise}px`,
        '--whole': `${end.along + end.length}px`,
        '--leg-lead': strokes[0].lead,
        '--leg-tail': end.tail,
      }}
    >
      {strokes.map((s, k) => (
        <span
          key={k}
          className="process-path__stroke"
          style={{
            '--x': `${s.x}px`,
            '--y': `${s.y}px`,
            '--length': `${s.length}px`,
            '--angle': `${s.angle}deg`,
            '--lead': s.lead,
            '--tail': s.tail,
            '--t0': s.t0,
            '--t1': s.t1,
            '--along': `${s.along}px`,
            '--join-in': k > 0 ? 1 : 0,
            '--join-out': k < strokes.length - 1 ? 1 : 0,
          }}
        >
          {thread ? (
            <span className="process-path__brush process-path__brush--thread" />
          ) : (
            <Ornament className="process-path__brush" name="rule-l" stretch />
          )}
        </span>
      ))}
    </span>
  );
}

/* The foothills the ashram stands among: three low ranges, the farthest palest, each a wash of
   the page's own colours (process-path.css) that thins toward its foot as a range does into
   the haze of the valley below it, so another theme repaints them. Drawn with the middle
   range's summit three quarters across and a quarter down (--summit-x, --summit-y), where
   the lamp stands; they reach far to its left, behind the way up. A slow wobble along each
   edge, so it reads laid by hand rather than ruled. Decorative. */
function Foothills() {
  const id = useId().replace(/[^\w-]/g, '');
  return (
    <svg className="process-path__hills" viewBox="0 0 1600 320" preserveAspectRatio="none" focusable="false">
      <defs>
        {/* Each range full where it rises, thinning to nothing at its foot (a luminance mask
            over its own bounds, so one serves all three) */}
        <linearGradient id={`${id}-thin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.2" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-haze`} maskContentUnits="objectBoundingBox">
          <rect width="1" height="1" fill={`url(#${id}-thin)`} />
        </mask>
      </defs>
      {Object.entries(RANGES).map(([name, d]) => (
        <path key={name} className={`process-path__range process-path__range--${name}`} d={d} mask={`url(#${id}-haze)`} />
      ))}
    </svg>
  );
}

const RANGES = {
  far: 'M0 172C11 172 44 172 66 171C88 169 110 165 132 163C154 162 178 164 200 164C222 164 244 162 266 161C288 160 310 157 332 156C354 155 378 157 400 156C422 155 444 154 466 153C488 151 510 147 532 145C554 143 580 142 600 140C620 138 635 136 653 133C670 131 688 127 706 124C723 122 743 123 760 120C777 117 791 112 806 109C822 106 837 105 852 102C868 99 885 96 900 92C915 88 926 83 940 79C953 74 966 70 979 67C993 63 1009 61 1020 58C1031 55 1038 54 1046 52C1055 49 1064 45 1073 42C1082 39 1093 35 1100 34C1107 33 1111 34 1117 33C1122 33 1127 33 1133 31C1139 30 1144 27 1150 26C1156 25 1161 26 1167 27C1172 28 1177 30 1183 31C1189 32 1193 31 1200 32C1207 33 1215 33 1223 35C1231 37 1238 41 1246 42C1254 44 1262 44 1270 46C1278 48 1288 50 1296 53C1305 55 1314 59 1323 62C1332 64 1341 65 1350 66C1359 67 1368 66 1376 65C1385 64 1394 60 1403 60C1412 59 1421 60 1430 62C1439 64 1450 68 1460 70C1470 71 1479 70 1489 71C1499 73 1511 76 1520 78C1530 80 1538 84 1546 86C1555 88 1564 88 1573 89C1582 90 1595 92 1600 92V320H0Z',
  mid: 'M0 238C9 237 35 235 53 234C70 233 88 233 106 233C123 233 142 234 160 234C178 234 195 236 213 236C230 235 248 233 266 233C283 232 302 231 320 230C338 229 355 228 373 227C390 227 408 225 426 224C443 223 463 223 480 222C497 221 511 219 526 218C542 216 557 214 572 213C588 211 604 211 620 210C636 209 651 207 666 205C682 204 697 203 712 201C728 199 745 197 760 194C775 191 786 188 800 185C813 183 826 180 839 177C853 175 868 174 880 172C892 170 902 168 913 165C924 162 935 158 946 155C957 152 970 149 980 146C990 143 998 138 1006 135C1015 132 1024 130 1033 127C1042 124 1052 121 1060 118C1068 115 1075 111 1083 109C1091 106 1098 105 1106 102C1114 100 1124 96 1130 94C1136 92 1139 90 1143 89C1148 89 1152 91 1156 90C1161 89 1166 86 1170 84C1174 82 1177 81 1180 81C1183 81 1186 84 1190 84C1193 83 1196 81 1200 80C1204 79 1209 79 1213 79C1218 79 1222 79 1226 79C1231 80 1234 81 1240 82C1246 83 1253 83 1260 85C1266 86 1273 88 1280 90C1286 92 1292 94 1300 96C1308 98 1318 101 1326 104C1335 107 1344 111 1353 113C1362 116 1370 118 1380 120C1390 122 1402 122 1413 125C1424 128 1435 134 1446 137C1457 140 1468 140 1480 142C1492 144 1506 146 1520 148C1533 149 1546 152 1559 153C1573 155 1593 157 1600 158V320H0Z',
  near: 'M0 282C11 282 44 280 66 279C88 279 110 278 132 277C154 276 178 275 200 274C222 273 244 274 266 273C288 273 310 272 332 272C354 271 380 270 400 270C420 270 435 270 453 270C470 269 488 267 506 266C523 265 542 265 560 264C578 263 595 260 613 259C630 258 648 258 666 258C683 257 702 255 720 254C738 253 755 252 773 251C790 249 808 247 826 246C843 244 864 243 880 242C896 241 906 239 920 238C933 237 946 237 959 236C973 234 988 232 1000 230C1012 228 1022 227 1033 226C1044 225 1055 225 1066 224C1077 223 1089 221 1100 220C1111 219 1122 220 1133 219C1144 218 1155 215 1166 214C1177 214 1189 214 1200 214C1211 214 1222 213 1233 214C1244 214 1255 215 1266 216C1277 216 1288 217 1300 218C1312 219 1326 220 1340 221C1353 223 1366 224 1379 225C1393 227 1408 229 1420 230C1432 231 1442 232 1453 233C1464 234 1475 233 1486 233C1497 234 1510 237 1520 238C1530 239 1538 240 1546 240C1555 241 1564 242 1573 242C1582 243 1595 244 1600 244V320H0Z',
};
