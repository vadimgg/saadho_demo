import { useEffect, useState } from 'react';
import { watchMarks } from '#lib/marksUnder.js';

// Where across the bar it looks at what is beneath it: near both ends of either half, so that what
// lies under both is about as wide as the half
const HALVES = [
  [0.12, 0.44],
  [0.56, 0.88],
];
const ENDS = HALVES.flat();

// How long the paper lies beneath the bar before it turns light again after a picture, in ms. In a
// list the next picture is soon there: scrolled at any pace but a slow one, the bar stays dark over
// them all and doesn't blink between. It can wait: its glass over pictures reads on the paper too
const LET_GO_MS = 600;

/**
 * What the bar stands over, from what lies under its drawings and under its words.
 * drawings, words: the kinds of mark (lib/marksUnder.js) at each of ENDS
 * now: what it was over
 *
 * A picture counts where it fills half the bar or more: a film with its words beside it, but not the
 * small still of a talk in a row. Under either the drawings or the words it turns the bar, as the dark
 * glass over pictures reads on the paper too, and the light one doesn't read on a picture. A dark
 * section, whose mark may be narrower than its colour, counts wherever it is, but must lie under both,
 * and be gone from both, so an edge resting on the bar can't turn it to and fro.
 */
export function groundUnder(drawings, words, now) {
  const [over, under] = [drawings, words].map((line) => {
    const holds = (kind) => (kinds) => kinds.has(kind);
    if ([line.slice(0, 2), line.slice(2)].some((ends) => ends.every(holds('picture')))) return 'picture';
    return line.some(holds('dark')) ? 'dark' : 'light';
  });
  if (over === 'picture' || under === 'picture') return 'picture';
  if (over === under) return over;
  return now === 'picture' ? 'dark' : now;
}

/**
 * What the bottom bar stands over: 'light' (the paper), 'dark' (a dark section) or 'picture' (a
 * picture that fills half the ground beneath it or more).
 * bar: a ref to the bar, whose first place says where its drawings and its words are
 */
export function useGround(bar) {
  const [ground, setGround] = useState('light');
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    let now = 'light';
    let letGo = 0;
    const turn = (to) => {
      now = to;
      setGround(to);
    };
    const marks = watchMarks({
      kinds: ['dark', 'picture'],
      places() {
        const { offsetWidth, offsetHeight } = bar.current;
        const place = bar.current.querySelector('.tabbar__item');
        return [...place.children].flatMap((part) => {
          const y = Math.round(window.innerHeight - offsetHeight + place.offsetTop + part.offsetTop + part.offsetHeight / 2);
          return ENDS.map((across) => ({ x: Math.round(offsetWidth * across), y, width: 1 }));
        });
      },
      tell(under) {
        const to = groundUnder(under.slice(0, ENDS.length), under.slice(ENDS.length), now);
        clearTimeout(letGo);
        if (now === 'picture' && to === 'light') letGo = setTimeout(turn, LET_GO_MS, to);
        else turn(to);
      },
    });
    // The bar comes and goes with the layout, and grows with the screen's foot
    const sized = new ResizeObserver(marks.again);
    sized.observe(bar.current);
    window.addEventListener('resize', marks.again);
    return () => {
      clearTimeout(letGo);
      window.removeEventListener('resize', marks.again);
      sized.disconnect();
      marks.stop();
    };
  }, [bar]);
  return ground;
}
