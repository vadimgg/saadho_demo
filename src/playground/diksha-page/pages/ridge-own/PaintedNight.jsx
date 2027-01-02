import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { SHEET } from './pictures.js';
import { usePaintedOver } from './usePaintedOver.js';
import './painted-night.css';

/** Where the words stand under the picture, and it has a sheet of its own (own-what.css has the same). */
export const TALL = '(max-width: 1099.98px)';

function Sheet({ name, keep, first }) {
  const { wide, tall } = SHEET[name];
  const sizes = `${TALL} max(100vw, 720px), max(100vw, 1240px)`;
  return (
    <picture>
      <source media={TALL} srcSet={tall.srcSet} sizes={sizes} width={tall.width} height={tall.height} />
      <img ref={keep} className={`painted-night__sheet painted-night__sheet--${name}`} srcSet={wide.srcSet} sizes={sizes} src={wide.src} width={wide.width} height={wide.height} alt="" loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'low' : undefined} decoding="async" />
    </picture>
  );
}

/** The sheet's pictures on one another, and what is drawn over them (children). images: a ref that gets them by name; first: it lies under the first screen, so they are fetched with it, after all else */
export function Sheets({ images, state, still, first, children }) {
  return (
    <div className="painted-night" data-state={state} data-still={still || undefined} aria-hidden="true">
      {Object.keys(SHEET).map((name) => (
        <Sheet key={name} name={name} first={first} keep={(el) => { images.current[name] = el; }} />
      ))}
      {children}
    </div>
  );
}

/**
 * A painting that is painted over before one's eyes: the full moon in its clouds; the night comes over it, stroke by stroke, as its own shadow goes over it each month, until nothing is left; and on the
 * dark three fingers of ash are drawn. Decorative: it fills the box it is put in, and its section says how large that is.
 *
 * room: a ref to the element in which the picture stays while one scrolls (usePaintedOver)
 */
export function PaintedNight({ room }) {
  const canvas = useRef(null);
  const place = useRef(null);
  const images = useRef({});
  const { arrived, still } = useArrival(place);
  const state = usePaintedOver({ canvas, images, room, arrived, still });
  return (
    <Sheets images={images} state={state} still={still}>
      <canvas ref={canvas} className="painted-night__canvas" />
      <span ref={place} className="painted-night__place" />
    </Sheets>
  );
}
