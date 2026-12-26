import { useCallback, useState } from 'react';

/**
 * Which way the window legend gallery's round arrows are pointing the reader
 * (GalleryWindowLegend), for the stage's `hint` (WindowStage): back (-1) or on (1) while an
 * arrow is under a mouse, or else while it has the keyboard's focus; none where that way ends.
 * A tap, or a click's own focus, is neither, so touch and a mouse's press leave no hint behind.
 *
 * atStart, atEnd: whether the stage is at its first photo, or its last
 * Returns { hint, wayProps(dir) }: the hint (-1 | 0 | 1), and the handlers for each arrow
 */
export function useLegendHint(atStart, atEnd) {
  const [hovered, setHovered] = useState(0);
  const [focused, setFocused] = useState(0);

  const wayProps = useCallback(
    (dir) => ({
      onPointerEnter: (e) => e.pointerType === 'mouse' && setHovered(dir),
      onPointerLeave: () => setHovered((had) => (had === dir ? 0 : had)),
      onFocus: (e) => e.target.matches(':focus-visible') && setFocused(dir),
      onBlur: () => setFocused((had) => (had === dir ? 0 : had)),
    }),
    [],
  );

  const toward = hovered || focused;
  const hint = (toward < 0 && atStart) || (toward > 0 && atEnd) ? 0 : toward;
  return { hint, wayProps };
}
