/*
  Waiting for motion to finish, instead of keeping timers in step with the CSS.

  Script that must act "once the card has folded" or "once the ripple has drained" asks
  the browser what is actually running, so the CSS stays the one place timings live:
  change a duration there and the script follows. Under reduced motion, what no longer
  moves has nothing to wait for, so nothing waits.

  Each resolves once every CSS transition (or keyframe animation) running right now on
  `el`, inside it, or on its pseudo-elements, has finished or been cancelled. Call it
  after the change that starts them has rendered (in an effect).

  `only` narrows what counts, when unrelated motion may be running in there too
  (e.g. only the lines fading out, not a field's focus colour):
    afterTransitions(form, (t) => t.transitionProperty === 'opacity')
*/

const endless = (a) => a.effect?.getComputedTiming().endTime === Infinity;

function settle(el, kind, only) {
  if (!el?.getAnimations) return Promise.resolve();
  const running = el
    .getAnimations({ subtree: true })
    .filter((a) => a instanceof kind && !endless(a) && (!only || only(a)));
  return Promise.allSettled(running.map((a) => a.finished)).then(() => {});
}

/** Once the CSS transitions now running on (and in) `el` are done. */
export const afterTransitions = (el, only) => settle(el, CSSTransition, only);

/** Once the CSS keyframe animations now running on (and in) `el` are done. */
export const afterAnimations = (el, only) => settle(el, CSSAnimation, only);

/** Whether someone has asked for reduced motion (for motion run from script). */
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A motion token as script needs it, so its value stays in tokens.css: a curve, or a duration in ms. */
export const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
export const ms = (name) => parseFloat(token(name)) * (token(name).endsWith('ms') ? 1 : 1000);
