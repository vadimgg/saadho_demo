import { useEffect } from 'react';

/** Where the browser can drive an animation by the scroll itself (gallery-ring.css does) */
const SCROLL_DRIVEN = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()');

/**
 * How far the ring has turned (--ring-at, 0 to 1), for a browser that cannot let the scroll
 * drive it: the track's progress through the screen, set in a frame after the scroll and only
 * while the track is on the screen, so nothing runs while it is not. Where the browser can, this
 * does nothing at all: the turn is the compositor's, with no script on the scroll.
 */
export function useRingTurn(trackRef) {
  useEffect(() => {
    const track = trackRef.current;
    if (SCROLL_DRIVEN || !track) return;
    let frame = 0;
    const set = () => {
      frame = 0;
      const { top, height } = track.getBoundingClientRect();
      const at = (innerHeight - top) / (height + innerHeight);
      track.style.setProperty('--ring-at', Math.min(Math.max(at, 0), 1).toFixed(4));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(set);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        set();
        window.addEventListener('scroll', onScroll, { passive: true });
      } else {
        window.removeEventListener('scroll', onScroll);
      }
    });
    io.observe(track);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [trackRef]);
}
