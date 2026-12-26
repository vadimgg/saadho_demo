import { useState } from 'react';

/**
 * Whose caption is on show under the numeral window gallery's stage, and whose just gave way
 * to it (GalleryWindowNumeral), so the one can rise in as the other drifts away. It follows
 * the photo in the centre, but holds while the stage is held (a finger or a trackpad on it),
 * so the caption changes once the reader lets go.
 *
 * at:      the photo in the centre (useWindow)
 * holding: whether the stage is being held
 * Returns { at, left }: the caption on show, and the one before it (null before any move)
 */
export function useCaptionTurn(at, holding) {
  const [turn, setTurn] = useState({ at, left: null });
  // Set while drawing, so the old caption starts away in the same moment the new one comes
  if (!holding && turn.at !== at) setTurn({ at, left: turn.at });
  return turn;
}
