import { useId, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { EMBLEMS } from './emblems.js';
import './emblem.css';

/**
 * An emblem drawn with the logo's brush (emblems.js, from saadho-animations): one of the
 * four yogas (gyan, bhakti, dhyan, karma) or the five fires (isht, guru, sadhana, sangha,
 * seva). Its ink is painted on, stroke by stroke, then its gold lights; after that it
 * rests. Ink takes the text colour around it; gold is ochre (--emblem-gold).
 *
 * name:   which emblem (content picks it; an unknown name draws nothing)
 * drawn:  when to paint it. Left out, it paints as it comes into view; true / false lets
 *         the parent decide (a step painted once it is reached).
 * Parents size it (the drawing fills its box) and may delay it with --delay. Decorative:
 * the words beside it say what it means.
 */
export function Emblem({ name, drawn, className }) {
  const ref = useRef(null);
  const auto = drawn === undefined;
  const seen = useInView(ref, 0.6);
  // Each drawing paints through its own mask, so two of one emblem never share an id
  const id = `emblem-${useId().replace(/[^\w-]/g, '')}`;
  const inner = EMBLEMS[name];
  if (!inner) return null;
  return (
    <svg
      ref={auto ? ref : undefined}
      className={cx('emblem', (auto ? seen : drawn) && 'is-drawn', className)}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      // Our own drawings, generated from saadho-animations (scripts/sync-emblems.mjs)
      dangerouslySetInnerHTML={{ __html: inner.replaceAll('__ID__', id) }}
    />
  );
}
