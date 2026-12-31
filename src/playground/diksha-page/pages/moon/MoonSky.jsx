import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { MOON_FACE } from './pictures.js';
import { useMoonSky } from './useMoonSky.js';
import './moon-sky.css';

const PICTURES = new Map();
/** The same object each time for the same clouds, so the sky isn't made anew. */
const picturesWith = (clouds) => {
  if (!PICTURES.has(clouds)) PICTURES.set(clouds, { face: MOON_FACE.src, clouds: clouds.src });
  return PICTURES.get(clouds);
};

/**
 * The night sky behind a section, with the painted moon in it: the clouds, and over them a canvas in which the moon goes its way and
 * lights the clouds it comes by (moonLight.js). It fills its section, which clips it and is its own ground (`isolation`), and lies behind the words.
 *
 *   <MoonSky clouds={NIGHT_CLOUDS} way={way} places={places} reached={…} isStill={…} />
 *   <MoonPlace ref={…} still={MOONS.half} />    where a moon stands among the words
 *
 * way, places, reached, isStill: useMoonSky. unseen: the clouds are painted on the section already, and are only what the light falls on.
 * Decorative: the moon is the picture of the way, and the words say the way.
 */
export function MoonSky({ clouds, way, places, reached, isStill, unseen = false, className }) {
  const sky = useRef(null);
  const canvas = useRef(null);
  const cloud = useRef(null);
  const state = useMoonSky({ sky, canvas, clouds: cloud, places, way, pictures: picturesWith(clouds), reached, isStill });
  return (
    <div ref={sky} className={cx('moon-sky', className)} data-state={state} data-come={reached > 0 || undefined} aria-hidden="true">
      <img ref={cloud} className={cx('moon-sky__clouds', unseen && 'moon-sky__clouds--unseen')} src={clouds.src} width={clouds.width} height={clouds.height} alt="" decoding="async" />
      <canvas ref={canvas} className="moon-sky__light" />
    </div>
  );
}

/** Where a moon stands: its box is as wide as the moon. `still`: the picture of it that stands there where none is drawn. */
export function MoonPlace({ ref, still, className }) {
  return (
    <span ref={ref} className={cx('moon-place', className)} aria-hidden="true">
      <img className="moon-place__still" src={still.src} width={still.width} height={still.height} alt="" loading="lazy" decoding="async" />
    </span>
  );
}
