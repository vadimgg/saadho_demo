import { useEffect, useRef } from 'react';

// How far a finger goes before its way is read (px): past a tap's wobble, so a touch that
// means to scroll the page down is never taken for the stage's
const LOCK = 8;
// Drawn further than this across the stage (px), a touch was a drag, not also a tap on the
// sliver it ends on
const TAP = 10;
// Where nothing follows the finger (reduced motion), a swipe this far across steps once (px):
// well past a tap's wobble, well short of a deliberate stroke
const SWIPE = 40;

/**
 * A finger's (or a pen's) hold on the window stage (useWindow's `hold`). Drawn across, the
 * stage takes the touch once its way is plain: it follows the finger, and the browser is kept
 * from taking it for a scroll or a swipe back. Drawn down, the touch is the page's scroll and
 * the stage lets it be (the stage's CSS leaves that, and a pinch's zoom, to the browser:
 * touch-action: pan-y pinch-zoom). A second finger (a pinch) or the browser taking the touch
 * over lets the stage settle back. Where the stage can't follow (reduced motion), a swipe
 * steps once as it ends. A mouse drags nothing: it has the arrows, and the slivers to click.
 *
 * stageRef: the stage
 * hold:     useWindow's hold: grab(), pull(px, t), letGo(t), drop(), step(dir)
 * on:       whether there is anywhere to go (more than one photo)
 * Returns a ref, whether the last touch was a drag, so a sliver it ends on isn't tapped too.
 */
export function useStageDrag(stageRef, hold, on) {
  const swiped = useRef(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !on) return;
    // The finger on the stage: where it went down, and once it has gone across, where it was
    // then and whether the stage follows it
    let touch = null;

    const down = (e) => {
      // Another pointer while a finger is on the stage (a second finger's pinch, or a mouse):
      // not a drag, and the stage settles back
      if (touch && e.pointerId !== touch.id) {
        if (touch.held) hold.drop();
        touch = null;
        return;
      }
      swiped.current = false;
      touch = e.pointerType === 'mouse' || !e.isPrimary ? null : { id: e.pointerId, x: e.clientX, y: e.clientY, across: false };
    };

    const move = (e) => {
      if (e.pointerId !== touch?.id) return;
      if (!touch.across) {
        const dx = e.clientX - touch.x;
        const dy = e.clientY - touch.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < LOCK) return;
        // Down: the page's scroll
        if (Math.abs(dy) >= Math.abs(dx)) {
          touch = null;
          return;
        }
        // Across: the stage's. Captured only now, so a plain tap still lands on its sliver
        touch.across = true;
        touch.from = e.clientX;
        stage.setPointerCapture(e.pointerId);
        touch.held = hold.grab();
      }
      if (touch.held) hold.pull(touch.from - e.clientX, e.timeStamp);
    };

    const up = (e) => {
      if (e.pointerId !== touch?.id) return;
      const { x, from, across, held } = touch;
      touch = null;
      if (!across) return;
      swiped.current = Math.abs(e.clientX - x) > TAP;
      if (held) {
        hold.pull(from - e.clientX, e.timeStamp);
        hold.letGo(e.timeStamp);
      } else if (Math.abs(e.clientX - x) >= SWIPE) {
        hold.step(e.clientX < x ? 1 : -1);
      }
    };

    // The browser took the touch over (a pinch's zoom), or the stage lost it: settle back
    const cancel = (e) => {
      if (e.pointerId !== touch?.id) return;
      if (touch.held) hold.drop();
      touch = null;
    };
    // Only the stage's own capture lost: a window's, which the touch began with, passes to the
    // stage as the stage takes it
    const lost = (e) => e.target === stage && cancel(e);

    // WebKit may still take a sideways touch for its own (bug 232545) unless told not to; only
    // once the touch is the stage's, so the page's scroll down is never held up
    const touchmove = (e) => {
      if (touch?.across && e.cancelable) e.preventDefault();
    };

    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', cancel);
    stage.addEventListener('lostpointercapture', lost);
    stage.addEventListener('touchmove', touchmove, { passive: false });
    return () => {
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', cancel);
      stage.removeEventListener('lostpointercapture', lost);
      stage.removeEventListener('touchmove', touchmove);
    };
  }, [stageRef, hold, on]);

  return swiped;
}
