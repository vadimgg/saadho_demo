import { useLayoutEffect, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { Sentence, sentenceOf } from './Sentence.jsx';
import './said.css';

/** How far down its room the middle of what can be read is: at the foot the words are lost, and the way back stands. */
const MIDDLE = 0.38;
/** So near to it, as a part of the room, a time that stands there anyway is enough. */
const NEAR = 0.15;

/**
 * All that is said, a sentence to a line, those that belong together a little closer: what flows through a room (useFlow).
 * ref: the list;  reading: useReadingSheet's;  isFull: nothing steps back, for someone reads elsewhere or looks for a word
 * hasTimes: a sentence's time comes with the pointer, and while one reads elsewhere (isFull) that of the one nearest the middle
 * times:    those whose time is there without it, by their number
 */
export const Said = ({ ref, reading, isFull, hasTimes, times, className }) => {
  const own = useRef(null);
  const list = ref ?? own;
  useLightInSight(list, reading.pieces);
  useTimeInSight(list, reading.pieces, hasTimes && isFull);
  return (
    <ol className={cx('said', isFull && 'is-full', className)} ref={list} lang={reading.given.text.language}>
      {reading.pieces.map(({ opens }, n) => {
        const time = times?.get(n);
        return (
          <Sentence
            key={n}
            {...sentenceOf(reading, n)}
            time={time ?? (hasTimes ? 'near' : undefined)}
            className={cx(opens && 'said__opens', time && 'said__timed') || undefined}
          />
        );
      })}
    </ol>
  );
};

/** Says of each sentence whether it is in sight of its room, or within a room of that (data-in-sight): those go softly into full
    ink, and only they have their time beside them (sentence.css). */
function useLightInSight(list, pieces) {
  useLayoutEffect(() => {
    const seen = new IntersectionObserver((all) => all.forEach(({ target, isIntersecting }) => target.toggleAttribute('data-in-sight', isIntersecting)), {
      root: list.current.closest('[data-said-room]'),
      rootMargin: '100% 0px',
    });
    [...list.current.children].forEach((one) => seen.observe(one));
    return () => seen.disconnect();
  }, [list, pieces]);
}

/** Says which sentence begins nearest to the middle of the room (data-tells), as the words go by: that one has its time there (sentence.css).
    Where one close by has its own already, no other comes. */
function useTimeInSight(list, pieces, isOn) {
  useLayoutEffect(() => {
    if (!isOn) return;
    const room = list.current.closest('[data-said-room]');
    const all = list.current.children;
    let tells;
    const look = () => {
      const middle = room.scrollTop + MIDDLE * room.clientHeight;
      // Halved to find it: there may be a thousand
      let [first, last] = [0, all.length - 1];
      while (last - first > 1) {
        const half = Math.floor((first + last) / 2);
        if (all[half].offsetTop > middle) last = half;
        else first = half;
      }
      const far = (one) => Math.abs(one.offsetTop - middle);
      const [nearest, next] = [all[first], all[last]].sort((a, b) => far(a) - far(b));
      const one = [nearest, next].find((one) => one.matches('.said__timed') && far(one) < NEAR * room.clientHeight) ?? nearest;
      if (one === tells) return;
      tells?.removeAttribute('data-tells');
      tells = one;
      tells.setAttribute('data-tells', '');
    };
    look();
    room.addEventListener('scroll', look, { passive: true });
    return () => {
      room.removeEventListener('scroll', look);
      tells.removeAttribute('data-tells');
    };
  }, [list, pieces, isOn]);
}
