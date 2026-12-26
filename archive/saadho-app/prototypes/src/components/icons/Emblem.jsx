import { useId, useRef } from 'react';
import { cx } from '../../lib/cx.js';
import { useInView } from '../../lib/hooks.js';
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
 * scroll: painted by the scroll instead, as part of a held scene: the parent names the
 *         scroll timeline and where in it the painting happens (emblem.css)
 * ghost:  its under-drawing shows faintly until it is painted (Archive: for the archived ListCards
 *         and ProseKindle, src/archive/program/)
 * Parents size it (the drawing fills its box) and may delay it with --delay. Decorative:
 * the words beside it say what it means.
 */
export function Emblem({ name, drawn, scroll = false, ghost = false, className }) {
  const ref = useRef(null);
  const auto = !scroll && drawn === undefined;
  const seen = useInView(ref, 0.6);
  // Each drawing paints through its own mask, so two of one emblem never share an id
  const id = `emblem-${useId().replace(/[^\w-]/g, '')}`;
  const inner = EMBLEMS[name];
  if (!inner) return null;
  let html = inner.replaceAll('__ID__', id);
  // The under-drawing: the same ink, unmasked, beneath the painted copy
  if (ghost) html = html.replace(/<g class="e-ink" mask="[^"]*">(.*?)<\/g>/s, '<g class="e-ghost">$1</g>$&');
  return (
    <svg
      ref={auto ? ref : undefined}
      className={cx('emblem', scroll && 'emblem--scroll', (auto ? seen : drawn) && 'is-drawn', className)}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      // Our own drawings, generated from saadho-animations (scripts/sync-emblems.mjs)
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
