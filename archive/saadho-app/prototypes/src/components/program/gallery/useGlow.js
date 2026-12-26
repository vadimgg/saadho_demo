import { useEffect, useRef, useState } from 'react';
import { afterTransitions } from '../../../lib/motion.js';

/**
 * The washes of light a glow gallery's night holds (GalleryGlow): one of the photo the row
 * rests on, and, while the light passes to the next, the one it is leaving. When the row comes
 * to rest on another photo, its wash is laid over the current one, and the current one is marked
 * `out` to fade away beneath it; once that fade has finished (waited for, so the CSS keeps the
 * timing), it leaves the page. So only these two are ever drawn. A rest that comes while the
 * light is still passing waits for it to finish, so no light is ever cut off part way: reading
 * on quickly, the room follows at its own slow pace, and settles on the last photo.
 *
 * rest: the photo the row rests on, or null while it moves (the light waits for it to land)
 * Returns { washes: [{ key, photo, out }], leaving }: `leaving` is the ref for the wash fading out.
 */
export function useGlow(rest) {
  const [washes, setWashes] = useState(() => [{ key: 0, photo: rest ?? 0, out: false }]);
  const leaving = useRef(null);
  const current = washes[washes.length - 1];
  const passing = washes.length > 1;
  // Changed while rendering, so the new light is never a frame late
  if (rest != null && rest !== current.photo && !passing) {
    setWashes([
      { ...current, out: true },
      { key: current.key + 1, photo: rest, out: false },
    ]);
  }

  const gone = passing ? washes[0].key : null;
  useEffect(() => {
    if (gone == null) return;
    let live = true;
    afterTransitions(leaving.current, (t) => t.transitionProperty === 'opacity').then(
      () => live && setWashes((ws) => ws.filter((w) => w.key !== gone)),
    );
    return () => {
      live = false;
    };
  }, [gone]);

  return { washes, leaving };
}
