import { useEffect, useState } from 'react';
import { afterTransitions } from '../../../lib/motion.js';

/**
 * A title settling like ink (the later window gallery's, GalleryWindowLater): once, as its
 * head arrives, its words come out of a soft blur one after another and sharpen where they
 * stand.
 *
 * Before then the title waits unseen in its place. Arriving in sight, once the face has
 * loaded (so the words are set as the reader will see them), its words are drawn apart, each
 * settling in turn (the design's CSS: they start from their @starting-style); once every word
 * has settled, it is the plain title again, so it wraps afresh as the screen changes. Arriving
 * unseen (`still`), it is simply there. Under reduced motion it settles all the same, as a
 * change of light: the CSS leaves out the little rise.
 *
 * inkRef:  the words' wrapper, drawn while the phase is 'ink', whose settling is waited on
 * arrival: { arrived, still }, the head's useArrival
 * Returns the phase: 'wait' (unseen, before it arrives) | 'ink' (the words settling) |
 *   'done' (the plain title)
 */
export function useInkWords(inkRef, { arrived, still }) {
  const [phase, setPhase] = useState('wait');

  // Arrived in sight: the words are drawn apart once the face they are set in is in
  useEffect(() => {
    if (!arrived || still || phase !== 'wait') return;
    let live = true;
    document.fonts.ready.then(() => live && setPhase('ink'));
    return () => {
      live = false;
    };
  }, [arrived, still, phase]);

  // Every word has settled: back to the plain text (where nothing ran, at once)
  useEffect(() => {
    if (phase !== 'ink') return;
    let live = true;
    afterTransitions(inkRef.current).then(() => live && setPhase('done'));
    return () => {
      live = false;
    };
  }, [phase, inkRef]);

  return arrived && still ? 'done' : phase;
}
