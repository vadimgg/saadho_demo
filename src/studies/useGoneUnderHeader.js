import { useEffect, useState } from 'react';

/**
 * Whether a section's menu has gone up under the header: it stands under it while its section is
 * on screen, and is pushed up past it when the section ends. Then it is hidden and out of reach
 * (study-section.css, `inert`), not seen through the header's glass. Read on every scroll, not
 * from an observer's changes, which a jump from far below to far above would never report.
 *
 * menu: the menu's own element (once it is drawn)
 */
export function useGoneUnderHeader(menu) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!menu) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;
      setGone(menu.getBoundingClientRect().top < header);
    };
    const soon = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', soon, { passive: true });
    window.addEventListener('resize', soon);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', soon);
      window.removeEventListener('resize', soon);
    };
  }, [menu]);
  return gone;
}
