import { useCallback, useEffect, useRef, useState } from 'react';

// How long the reader must be still, the row resting on one photo, before the room settles
// round it (its neighbours dim a step further): a deliberate pause, as a screen at rest dims
// what is out of focus after a moment of stillness
const HUSH_AFTER_MS = 4000;

/**
 * The light in the lamp's room (GalleryLamp): whether the reader has come to the gallery, is
 * moving along it, has come to rest on a photo (its lamp lit), or has been still there a while
 * (the room settled round it). Any move along the row, or a pointer moving over it, brings the
 * room back from its stillness and counts the stillness again.
 *
 * arrived:  whether the reader has come to the gallery (useArrival)
 * still:    whether they came to it unseen (useArrival)
 * settled:  whether the row is at rest (useCentre)
 * told:     the photo last moved to (useCentre). A jump (under reduced motion a step goes at
 *           once) can end before the row is ever seen moving, so a move is known by this too
 * Returns { room, unseen, wake }:
 *   room    'waiting' (not yet come to) | 'moving' | 'lit' (at rest: the centre's lamp lit) |
 *           'hushed' (still a while: the neighbours dimmed a step further)
 *   unseen  reached unseen and not stirred since, so shown as it is, its light not rising
 *           (data-arrived="still")
 *   wake    for any sign of the reader over the row (a pointer moving, focus)
 */
export function useLampRoom(arrived, still, settled, told) {
  const [hushed, setHushed] = useState(false);
  const [stirred, setStirred] = useState(false);
  const [movedTo, setMovedTo] = useState(told);
  const resting = arrived && settled;
  const restingRef = useRef(resting);
  restingRef.current = resting;
  const timer = useRef(null);

  const hushLater = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setHushed(true), HUSH_AFTER_MS);
  }, []);

  // A move clears the hush, and each rest is counted from its start
  const moved = told !== movedTo;
  if (moved) setMovedTo(told);
  if (hushed && (moved || !resting)) setHushed(false);
  useEffect(() => {
    if (resting) hushLater();
    return () => clearTimeout(timer.current);
  }, [resting, told, hushLater]);

  const wake = useCallback(() => {
    if (!restingRef.current) return;
    setHushed(false);
    hushLater();
  }, [hushLater]);

  const room = !arrived ? 'waiting' : !settled ? 'moving' : hushed ? 'hushed' : 'lit';
  // Reached unseen, the room stands lit at once; from its first change on, it changes gently
  if (arrived && !stirred && (room !== 'lit' || moved)) setStirred(true);
  return { room, unseen: still && !stirred, wake };
}
