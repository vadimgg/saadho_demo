import { useEffect, useRef } from 'react';
import { SECTION_JUMP_EVENT } from '../../../lib/sectionJump.js';

/**
 * Takes jumps asked for with jumpToSection (lib/sectionJump.js): `take(id)` returns true when
 * it has gone there (a section it knows), false to leave it to the plain scroll. Only the
 * archived section navigator listens, so a jump lands just under its bar and the bar names
 * where the page is going.
 */
export function useSectionJumpRequests(take) {
  const latest = useRef(take);
  useEffect(() => {
    latest.current = take;
  });
  useEffect(() => {
    const on = (e) => {
      if (latest.current(e.detail.id)) e.preventDefault();
    };
    window.addEventListener(SECTION_JUMP_EVENT, on);
    return () => window.removeEventListener(SECTION_JUMP_EVENT, on);
  }, []);
}
