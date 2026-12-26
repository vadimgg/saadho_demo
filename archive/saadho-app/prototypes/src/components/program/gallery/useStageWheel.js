import { useEffect } from 'react';

// A swipe is over once the wheel has been quiet this long (ms): at first a while, then a
// little longer than the gap between its last two events, within bounds (as the wheel-gestures
// library reads them: events come every frame while the fingers move, sparser as they slow)
const QUIET_FIRST = 400;
const QUIET_SCALE = 1.2;
const QUIET_MIN = 100;
const QUIET_MAX = 1000;
// The fingers have lifted once the deltas fall away steadily, each this share of the one before,
// this many times running: the momentum the system adds after a flick, a slowing hand's last
const DECAY_LOW = 0.6;
const DECAY_HIGH = 0.96;
const DECAY_RUN = 5;
// In a momentum's tail, a delta this much bigger than the last (and more than a few px) is a
// new swipe, not the tail
const FRESH = 2;
const FRESH_MIN = 2;
// Where the stage can't follow (reduced motion), a swipe this far steps once (px)
const NUDGE = 30;
// A wheel that counts in lines: about a line of text each (px)
const LINE = 16;

/** Whether the deltas (newest last) fall away steadily: the fingers have lifted. */
function decaying(sizes) {
  if (sizes.length <= DECAY_RUN) return false;
  return sizes.slice(-DECAY_RUN - 1).every((s, j, run) => j === 0 || (run[j - 1] > 0 && s / run[j - 1] >= DECAY_LOW && s / run[j - 1] <= DECAY_HIGH));
}

/**
 * A trackpad's sideways swipe over the window stage (useWindow's `hold`), read from its wheel
 * events. Each swipe is read on its first event: sideways, it is the stage's whole, every event
 * of it held back from the browser (so it never scrolls or swipes the page back, at the row's
 * ends too); down, or a pinch (ctrlKey), it is the page's, and the stage lets it be. The stage
 * follows the fingers as it would a finger's drag, and is let go as they lift: at the first of
 * the momentum the system adds after a flick, or once the wheel falls quiet. The rest of the
 * momentum is let pass unheeded, unless a new swipe begins in it. Where the stage can't follow
 * (reduced motion), a swipe steps once, as soon as it has gone a little way.
 *
 * stageRef: the stage
 * hold:     useWindow's hold: grab(), pull(px, t), letGo(t), step(dir)
 * on:       whether there is anywhere to go (more than one photo)
 */
export function useStageWheel(stageRef, hold, on) {
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !on) return;
    // The swipe under way: whether it is the stage's, how far it has gone, its last deltas, and
    // whether the stage was let go (or stepped) in it
    let swipe = null;
    let quiet = 0;

    const end = () => {
      if (swipe?.held && !swipe.gone) hold.letGo();
      swipe = null;
    };

    const wheel = (e) => {
      // A pinch: the browser's zoom
      if (e.ctrlKey) return;
      const unit = e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? stage.clientWidth : 1;
      const dx = e.deltaX * unit;
      const dy = e.deltaY * unit;
      const size = Math.hypot(dx, dy);
      const t = e.timeStamp;
      // A new swipe begun in the tail of one the stage let go of, or of the page's (a swipe
      // part way through is never the stage's: the browser would no longer let it be held back)
      if ((swipe?.gone || swipe?.own === false) && size > Math.max(FRESH_MIN, FRESH * swipe.sizes.at(-1))) swipe = null;
      if (swipe) {
        swipe.quiet = Math.min(Math.max((t - swipe.t) * QUIET_SCALE, QUIET_MIN), QUIET_MAX);
      } else {
        if (!dx && !dy) return;
        // Read on its first event: the only one the browser lets the page hold back
        const own = e.cancelable && Math.abs(dx) > Math.abs(dy);
        swipe = { own, t, quiet: QUIET_FIRST, travel: 0, sizes: [], held: own && hold.grab(), gone: false };
      }
      swipe.t = t;
      clearTimeout(quiet);
      quiet = setTimeout(end, swipe.quiet);
      swipe.sizes.push(size);
      if (swipe.sizes.length > DECAY_RUN + 1) swipe.sizes.shift();
      if (!swipe.own) return;
      e.preventDefault();
      if (swipe.gone) return;
      if (swipe.held && decaying(swipe.sizes)) {
        swipe.gone = true;
        hold.letGo(t);
        return;
      }
      swipe.travel += dx;
      if (swipe.held) {
        hold.pull(swipe.travel, t);
      } else if (Math.abs(swipe.travel) >= NUDGE) {
        swipe.gone = true;
        hold.step(Math.sign(swipe.travel));
      }
    };

    stage.addEventListener('wheel', wheel, { passive: false });
    return () => {
      stage.removeEventListener('wheel', wheel);
      clearTimeout(quiet);
    };
  }, [stageRef, hold, on]);
}
