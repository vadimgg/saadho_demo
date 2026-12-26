import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { afterTransitions, prefersReducedMotion } from '../../../lib/motion.js';

// How long a mouse rests on a name or a photo before it is chosen, so a pointer only passing
// over the index on its way elsewhere doesn't set the light running along it (hover intent)
const HOVER_INTENT_MS = 110;
// How long every photo stands in its light once the arrival has lit them all, before all but
// the chosen one settle back into the night (a pause to take them in)
const WAVE_HOLD_MS = 700;

/**
 * The light of a gallery's index (GalleryIndex): which photo is chosen, and how far the section
 * has come into its light.
 *
 * phase:  'dark' until the photos first come into view; then 'wave', the first page's photos
 *         coming into their light one after another (the CSS paces them); once they are all
 *         lit, a pause, then 'rest': all but the chosen photo settle back unlit. Reached unseen,
 *         or under reduced motion, it goes straight to 'rest'. Choosing during the wave ends it.
 * chosen: the photo in the light, the first at the start; its page is the one on show
 *         (useIndexPages). A click or a tap on a photo or a name chooses it, and so does a mouse
 *         resting on one, or focus on a name: choosing only changes the light and the words
 *         beside it, never moves the page, so it may follow the reader this lightly.
 * Keys, on the names: ↑/↓ to the name before or after, past a page's end onto the next page's
 * first (or back onto the last page's last), so one key walks the whole gallery, the pages
 * turning under it; Home and End to the page's first and last. Focus follows the choice, once
 * the name chosen is on show.
 *
 * count:    how many photos
 * pages:    the pages, [{ from, to }] (indexCluster.js)
 * arrival:  { arrived, still }: whether the photos have arrived, and whether unseen (useArrivals)
 * stage:    a ref to the photos' stage (the wave runs in it)
 * buttons:  a ref holding the names' buttons, by photo
 * Returns { chosen, phase, choose(i), pointing(i), onKeyDown }: pointing(i) is the pointer
 * handlers for photo i and its name; onKeyDown goes round the names.
 */
export function useIndexLight(count, pages, { arrived, still }, stage, buttons) {
  const [chosen, setChosen] = useState(0);
  const [phase, setPhase] = useState('dark');
  if (arrived && phase === 'dark') setPhase(still || prefersReducedMotion() ? 'rest' : 'wave');
  // An index shortened under it (fewer photos) keeps a photo chosen
  if (chosen > count - 1) setChosen(Math.max(0, count - 1));

  // Once the wave has lit every photo, and the pause after it, the light settles
  useEffect(() => {
    if (phase !== 'wave') return;
    let timer = 0;
    let done = false;
    afterTransitions(stage.current, (t) => t.transitionProperty === 'filter').then(() => {
      if (!done) timer = setTimeout(() => setPhase('rest'), WAVE_HOLD_MS);
    });
    return () => {
      done = true;
      clearTimeout(timer);
    };
  }, [phase, stage]);

  const choose = useCallback((i) => {
    setChosen(i);
    setPhase((p) => (p === 'wave' ? 'rest' : p));
  }, []);

  const intent = useRef(0);
  useEffect(() => () => clearTimeout(intent.current), []);
  const pointing = useCallback(
    (i) => ({
      onPointerEnter: (e) => {
        if (e.pointerType === 'touch') return;
        clearTimeout(intent.current);
        intent.current = setTimeout(() => choose(i), HOVER_INTENT_MS);
      },
      onPointerLeave: () => clearTimeout(intent.current),
    }),
    [choose],
  );

  // A name reached by a key takes focus once it is on show: its page turned in, or (under the
  // photos, where only the chosen name shows) itself chosen
  const focusing = useRef(-1);
  useLayoutEffect(() => {
    if (focusing.current !== chosen) return;
    focusing.current = -1;
    buttons.current[chosen]?.focus();
  }, [chosen, buttons]);

  const onKeyDown = useCallback(
    (e) => {
      const at = buttons.current.indexOf(e.target);
      if (at < 0) return;
      const page = pages.find((p) => at < p.to);
      const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: page.from, End: page.to - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const i = Math.max(0, Math.min(count - 1, to));
      if (i === at) return;
      if (i === chosen) {
        buttons.current[i]?.focus();
        return;
      }
      focusing.current = i;
      choose(i);
    },
    [buttons, pages, count, chosen, choose],
  );

  return { chosen, phase, choose, pointing, onKeyDown };
}
