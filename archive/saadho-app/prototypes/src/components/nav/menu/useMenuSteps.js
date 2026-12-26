import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../../lib/motion.js';
import { pulseFrom, reachAt } from './ripple.js';

/**
 * Moving between the phone menu's levels (menu.css, "Moving between levels").
 *
 * Going in, the section you tapped stays: its name travels up to head its level while
 * everything else fades, its pages unfold beneath it, then its photo prints in. Going
 * back, the photo and pages fold away into the name, which travels back down to its
 * place among the sections as they return around it. Levels opened from a small label
 * (Sign in, your space) have no name in the large type to carry, so they keep the same
 * pacing without the travel.
 *
 * A pulse (Donate): its clay spills out of the pill as a ripple over the whole menu,
 * the way the menu itself spread from ☰, and a ripple of the paper follows it out,
 * leaving a fresh page for its level. Nothing travels: the pill and the level's name
 * look nothing alike, so the name surfaces on the new page as the paper passes over it.
 * plan() measures where the ripples start (the pill), how far they must reach, and,
 * from their pace in the CSS (--pulse-pace, --pulse-clay-at, --pulse-paper-at on the
 * menu), when the paper will pass the name (ripple.js, pulseFrom). (Donate without pages
 * leaves the menu with the same pulse instead: usePulseExit.)
 *
 * The name is two elements, one in each level: the section's line in MenuRoot and its
 * level's heading (MenuLevel). Before the view changes, plan() measures where the one
 * on show is now and where the arriving one will rest. The arriving one starts from
 * there (--fly-x, --fly-y) and travels home; the other hides at once, so the eye sees
 * one word. Under reduced motion nothing travels or ripples: the heading fades in where
 * it rests.
 *
 * Returns
 *   step: { dir: 'in' | 'out', pulse? } while the view is the one it was planned for;
 *         null as the menu opens, or after a change made from outside (the app, not a tap here),
 *         which keep the menu's plain arrival. pulse: { x, y, r } the ripples' centre
 *         and reach, in the menu's own coordinates once it is scrolled to the top (the
 *         screen's, then); pace { ms, curve }, clayAt, paperAt: when each starts (ms);
 *         edge: how soft their edges are (px);
 *         headAt: when the paper reaches the level's name (ms)
 *   plan(from, to, opener): call just before changing the view; opener: what was tapped
 *         (a pulse spreads from it)
 *   word(key, where, { pulse }): props for a name's line, where = 'root' | 'level':
 *         ref, data-flight ('from' hides at once, 'to' travels) and its starting offset.
 *         pulse: this level opens with the pulse instead of a travel.
 */
export function useMenuSteps({ open, view, scroller }) {
  const [planned, setPlanned] = useState(null);
  const words = useRef(new Map());
  const pulses = useRef(new Set());

  // Every opening starts afresh with the ripple's own choreography
  useEffect(() => {
    if (!open) setPlanned(null);
  }, [open]);

  const step = planned && planned.to === view ? planned : null;

  const plan = (from, to, opener) => {
    const dir = from === null && to !== null ? 'in' : from !== null && to === null ? 'out' : null;
    if (!dir) return setPlanned(null);
    const key = dir === 'in' ? to : from;
    const leaving = words.current.get(`${dir === 'in' ? 'root' : 'level'}:${key}`);
    const arriving = words.current.get(`${dir === 'in' ? 'level' : 'root'}:${key}`);
    const box = scroller.current;
    const still = prefersReducedMotion();
    if (pulses.current.has(key)) {
      // The ripples start from the pill and reach past the farthest corner of the screen
      let pulse = null;
      if (dir === 'in' && opener && box && !still) {
        pulse = pulseFrom(opener, box);
        const name = arriving?.getBoundingClientRect();
        const at = name ? { x: name.left + name.width / 2, y: name.top + name.height / 2 + box.scrollTop } : pulse;
        pulse.headAt = Math.round(pulse.paperAt + reachAt(pulse, pulse.r, at, pulse.pace));
      }
      return setPlanned({ dir, to, key, fly: null, pulse });
    }
    let fly = null;
    if (leaving && arriving && box && !still) {
      // Where the leaving word is seen now (mid-way, if it's still travelling), and where
      // the arriving one will rest: where it is, less its own drift (a translate), once
      // the new level is scrolled to the top
      const seen = leaving.getBoundingClientRect();
      const rest = arriving.getBoundingClientRect();
      const drift = new DOMMatrixReadOnly(getComputedStyle(arriving).transform);
      fly = {
        x: seen.left + seen.width / 2 - (rest.left - drift.e + rest.width / 2),
        y: seen.top + seen.height / 2 - (rest.top - drift.f + box.scrollTop + rest.height / 2),
      };
    }
    setPlanned({ dir, to, key, fly, pulse: null });
  };

  const word = (key, where, { pulse = false } = {}) => {
    if (pulse) pulses.current.add(key);
    const id = `${where}:${key}`;
    const fly = step?.key === key ? step.fly : null;
    const role = fly && (where === (step.dir === 'in' ? 'level' : 'root') ? 'to' : 'from');
    return {
      ref: (el) => (el ? words.current.set(id, el) : words.current.delete(id)),
      'data-flight': role || undefined,
      style: role === 'to' ? { '--fly-x': `${fly.x.toFixed(2)}px`, '--fly-y': `${fly.y.toFixed(2)}px` } : undefined,
    };
  };

  return { step, plan, word };
}
