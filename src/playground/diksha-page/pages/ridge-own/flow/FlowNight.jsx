import { useRef } from 'react';
import { useMediaQuery } from '#lib/hooks.js';
import { Sheets, TALL } from '../PaintedNight.jsx';
import { useFlow } from './useFlow.js';

function Night({ room, pace }) {
  const canvas = useRef(null);
  const images = useRef({});
  const state = useFlow({ canvas, images, room, pace });
  return (
    <Sheets images={images} state={state} first>
      <canvas ref={canvas} className="painted-night__canvas" />
    </Sheets>
  );
}

/**
 * The painted night (PaintedNight), lying under the first screen from the beginning. As that goes up, the moonlight is brushed onto the dark behind it; then the night goes over the moon, and the ash is drawn.
 *
 * room: a ref to the element in which it stays;  pace: what drives the time (useFlow)
 */
export function FlowNight(props) {
  // A phone turned on its side has another sheet: begun anew
  const isTall = useMediaQuery(TALL);
  return <Night key={isTall} {...props} />;
}
