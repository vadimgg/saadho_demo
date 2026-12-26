import { useCallback, useState } from 'react';

/**
 * Which way the later window gallery's controls are pointing the reader (GalleryWindowLater),
 * for the stage's `hint` (WindowStage): Earlier (-1) or Later (1) while it is under a mouse,
 * or else while it has the keyboard's focus; none at a way's end, where it goes nowhere. A tap,
 * or a click's own focus, is neither, so touch and a mouse's press leave no hint behind.
 *
 * atStart, atEnd: whether the stage is at its first photo, or its last
 * Returns { hint, wayProps(dir) }: the hint (-1 | 0 | 1), and each way's handlers
 */
export function useWayHint(atStart, atEnd) {
  const [hovered, setHovered] = useState(0);
  const [focused, setFocused] = useState(0);

  const wayProps = useCallback(
    (dir) => ({
      onPointerEnter: (e) => e.pointerType === 'mouse' && setHovered(dir),
      onPointerLeave: () => setHovered((had) => (had === dir ? 0 : had)),
      onFocus: (e) => e.currentTarget.matches(':focus-visible') && setFocused(dir),
      onBlur: () => setFocused((had) => (had === dir ? 0 : had)),
    }),
    [],
  );

  const toward = hovered || focused;
  const hint = (toward < 0 && atStart) || (toward > 0 && atEnd) ? 0 : toward;
  return { hint, wayProps };
}
