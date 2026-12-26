/*
  Links that script takes over for a moment (to open a card, or to play something before
  going) must stay links: every way of opening one other than a plain click remains the
  browser's own.
*/

/**
 * Whether a click would follow its link right here: the main button (keyboard Enter
 * counts), no modifier key (which opens a new tab or window, or downloads), and nobody
 * has handled it already. Middle clicks never arrive as clicks.
 */
export const isPlainClick = (e) =>
  !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
