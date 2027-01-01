import { useEffect, useRef, useState } from 'react';
import { useArrival } from '#lib/hooks.js';
import { PaintedImage } from '../../given/PaintedImage.jsx';
import { FACE, PAPER } from './pictures.js';
import './face-over-range.css';

/** How much of the sky is on the screen when the light begins: by then one sees the mountains it comes from behind. */
const SEEN_AT = 0.5;

/**
 * The sky over the mountains where the moon rose, and light behind them again. The light comes up through the clouds, and he is there between them: one face, half Shiva, half
 * Shakti. Last, by itself, the thin moon in his hair. Once, as one comes to it; passed unseen or come to from below, it is there whole. Nothing in it moves: only the light
 * changes, so reduced motion has the same.
 *
 * It is one light in several pictures of one frame, each laid over the last: no light goes out while another comes.
 *
 * range: the mountains by night, { src, width, height, peak, srcSet?, narrow? };  lit: the same range with the light behind it
 * The page says how wide they are and where across the screen (--ridge-w, --ridge-x: ridge.css). Decorative.
 */
export function FaceOverRange({ range, lit }) {
  const room = useRef(null);
  const isThere = useAllThere(room);
  const { arrived, still } = useArrival(room, SEEN_AT);
  const painted = { loading: 'lazy', decoding: 'async' };
  return (
    <div
      ref={room}
      className="face-over-range"
      data-come={(arrived && isThere) || undefined}
      data-still={still || undefined}
      style={{ '--range-shape': range.height / range.width }}
      aria-hidden="true"
    >
      <div className="face-over-range__sky">
        <PaintedImage picture={FACE.firstLight} className="face-over-range__first" {...painted} />
        <PaintedImage picture={FACE.dusk} className="face-over-range__dusk" {...painted} />
        <PaintedImage picture={FACE.him} className="face-over-range__him" {...painted} />
        <PaintedImage picture={FACE.moon} className="face-over-range__moon" {...painted} />
      </div>
      <div className="face-over-range__range">
        <PaintedImage picture={range} {...painted} />
        <PaintedImage picture={lit} className="face-over-range__range-lit" {...painted} />
      </div>
      <div className="face-over-range__sky">
        <PaintedImage picture={FACE.mist} className="face-over-range__mist" {...painted} />
      </div>
      <div className="face-over-range__paper" style={{ backgroundImage: `url(${PAPER})` }} />
    </div>
  );
}

/** Fetches all the pictures in `ref`, and says when they can be drawn: the light waits for them, or he would come in a leap. One that can't be had keeps nobody waiting. */
function useAllThere(ref) {
  const [isThere, setThere] = useState(false);
  useEffect(() => {
    let isHere = true;
    const pictures = [...ref.current.querySelectorAll('img')];
    Promise.allSettled(
      pictures.map((img) => {
        img.loading = 'eager';
        return img.decode();
      }),
    ).then(() => isHere && setThere(true));
    return () => {
      isHere = false;
    };
  }, [ref]);
  return isThere;
}
