import { useLayoutEffect, useState } from 'react';

/**
 * Prototype: what the browser computes for each role's sample (refs.current[role], an
 * element wearing that role's class), and the screen's width, read again as the width
 * changes, so the large roles can be seen growing. Returns { width, readings: { role:
 * { family, weight, size, lh, track, capitals } } }, sizes in px.
 */
export function useTypeReadings(refs) {
  const [state, setState] = useState({ width: 0, readings: {} });
  useLayoutEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const readings = {};
      for (const [role, el] of Object.entries(refs.current)) {
        if (el) readings[role] = readType(el);
      }
      // The width vw measures, so it matches the fluid roles' line (tokens.css, --type-grow)
      setState({ width: window.innerWidth, readings });
    };
    const onResize = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
    };
  }, [refs]);
  return state;
}

function readType(el) {
  const s = getComputedStyle(el);
  return {
    // The first face asked for (the one on show, once it has loaded)
    family: s.fontFamily.split(',')[0].replace(/['"]/g, '').trim(),
    weight: s.fontWeight,
    size: parseFloat(s.fontSize),
    lh: parseFloat(s.lineHeight),
    // `normal` reads as no tracking
    track: parseFloat(s.letterSpacing) || 0,
    capitals: s.textTransform === 'uppercase',
  };
}
