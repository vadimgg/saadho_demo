import { useLayoutEffect } from 'react';

// How far down the head must be pulled to let the sheet go, and the flick that lets it go
// sooner (a quick pull: faster than this, and at least that far, as a phone's own sheets do)
const CLOSE_AT = 90; // px
const FLICK_SPEED = 0.45; // px per ms
const FLICK_MIN = 16; // px
// Pulled upward, it gives only a little: a sheet already as tall as its pages has nowhere to go
const RESIST = 6;
// A finger held still this long before letting go has no flick left in it
const STILL = 100; // ms

/**
 * Pulling a sheet down by its head closes it, as a phone's sheets close: rise's (TrayRise.jsx,
 * tray-rise.css) and tide's (TrayTide.jsx, tray-tide.css), which follow the same two marks.
 * Pressed on its head's line (not on its links or its ×), the sheet follows the finger down,
 * and gives a little if pulled up. Let go far enough down, or with a flick, it closes; otherwise
 * it eases back into place.
 *
 * The sheet's motion stays in its CSS (tray-rise.css): the hook only says where the finger
 * holds it (--drag on the sheet) and what is happening, as one state (data-drag):
 *   hold   following the finger, nothing eased
 *   back   let go, easing back into place
 *   away   let go to close: the sheet sinks on from where the finger left it (as it does if the
 *          card is closed mid-pull, by Esc). Under reduced motion it fades where it was left
 * What a pull leaves behind is cleared as the card next opens, so it always rises from its foot.
 *
 * trayRef: the card (TabTray's root); onClose: closes it (useTabTray); open: whether it's open.
 */
export function useTrayRiseDrag(trayRef, onClose, open) {
  useLayoutEffect(() => {
    const tray = trayRef.current;
    if (!tray || !open) return;
    // Opening again: the sheet rises from its foot, whatever the last pull left
    delete tray.dataset.drag;
    tray.style.removeProperty('--drag');

    let pull = null;
    const at = (dy) => tray.style.setProperty('--drag', `${dy > 0 ? dy : dy / RESIST}px`);

    const down = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      // The head's line (TabTray's), but not its links and buttons, which keep their taps
      if (!e.target.closest('.tab-tray__top') || e.target.closest('a, button')) return;
      pull = { id: e.pointerId, y0: e.clientY, y: e.clientY, t: e.timeStamp, v: 0, moved: false };
      tray.setPointerCapture(e.pointerId);
    };

    const move = (e) => {
      if (e.pointerId !== pull?.id) return;
      const dt = e.timeStamp - pull.t;
      // The pull's speed, smoothed over the last few moves
      if (dt > 0) pull.v = 0.7 * ((e.clientY - pull.y) / dt) + 0.3 * pull.v;
      pull.y = e.clientY;
      pull.t = e.timeStamp;
      if (!pull.moved) {
        pull.moved = true;
        tray.dataset.drag = 'hold';
      }
      at(pull.y - pull.y0);
    };

    const up = (e) => {
      if (e.pointerId !== pull?.id) return;
      const { y0, y, t, v, moved } = pull;
      pull = null;
      if (!moved) return;
      const dy = y - y0;
      const speed = e.timeStamp - t > STILL ? 0 : v;
      const away = e.type === 'pointerup' && (dy > CLOSE_AT || (speed > FLICK_SPEED && dy > FLICK_MIN));
      if (away) {
        tray.dataset.drag = 'away';
        onClose();
      } else {
        tray.dataset.drag = 'back';
        tray.style.removeProperty('--drag');
      }
    };

    tray.addEventListener('pointerdown', down);
    tray.addEventListener('pointermove', move);
    tray.addEventListener('pointerup', up);
    tray.addEventListener('pointercancel', up);
    return () => {
      tray.removeEventListener('pointerdown', down);
      tray.removeEventListener('pointermove', move);
      tray.removeEventListener('pointerup', up);
      tray.removeEventListener('pointercancel', up);
      // Closed mid-pull (Esc): it sinks on from where the finger held it
      if (pull?.moved) tray.dataset.drag = 'away';
      pull = null;
    };
  }, [trayRef, onClose, open]);
}
