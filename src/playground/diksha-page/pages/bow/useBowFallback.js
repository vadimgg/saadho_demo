import { useEffect } from 'react';

/**
 * Where the browser has no scroll timelines: how far one has come down the bow and then up into the light, each 0 to 1, as --bow-at and --bow-risen, by which its
 * animations are held (bow-passage.css). Everywhere else CSS does it alone, and nothing runs here.
 */
export function useBowFallback(whole) {
  useEffect(() => {
    if (CSS.supports('animation-timeline: view()')) return undefined;
    const el = whole.current;
    const share = (x) => Math.min(1, Math.max(0, x)).toFixed(4);
    const follow = () => {
      const { top, height } = el.getBoundingClientRect();
      const down = el.querySelector('.bow-passage__way').offsetHeight - window.innerHeight;
      const rising = el.querySelector('.bow-passage__rise').offsetHeight;
      el.style.setProperty('--bow-at', share(-top / down));
      el.style.setProperty('--bow-risen', share(1 - (height - window.innerHeight + top) / rising));
    };
    follow();
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
    };
  }, [whole]);
}
