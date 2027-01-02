import { useEffect } from 'react';

/**
 * A part of a section that stays on the screen for a while as one scrolls: `position: sticky` in CSS, in an element with more room under it (own-what.css). Where the part is higher than the screen, it goes on
 * until its foot is there, and stays then: only its layout knows how high that is, so its place is written on the room, `--stays-at`.
 *
 * room: a ref to that element. In it, what may stay has `data-stays`; at one width one of them is the sticky one.
 */
export function useStays(room) {
  useEffect(() => {
    const el = room.current;
    const all = [...el.querySelectorAll('[data-stays]')];
    const measure = () => {
      const one = all.find((part) => getComputedStyle(part).position === 'sticky');
      el.style.setProperty('--stays-at', `${Math.min(0, innerHeight - (one?.offsetHeight ?? 0))}px`);
    };
    const sizes = new ResizeObserver(measure);
    all.forEach((part) => sizes.observe(part));
    addEventListener('resize', measure);
    return () => {
      sizes.disconnect();
      removeEventListener('resize', measure);
    };
  }, [room]);
}

/** From its top at the screen's to where it lets go, in points: what goes by before it stays, and the stay (`--stay`, in hundredths of the screen). */
export function stayOf(room) {
  const style = getComputedStyle(room);
  return (innerHeight * parseFloat(style.getPropertyValue('--stay'))) / 100 - parseFloat(style.getPropertyValue('--stays-at'));
}
