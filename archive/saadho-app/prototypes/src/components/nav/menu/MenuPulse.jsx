import './menu-pulse.css';

/**
 * Donate's pulse (useMenuSteps opening its level, or usePulseExit leaving for its page):
 * a wave of clay spreading from the pill over the whole menu, the paper close behind it,
 * which leaves a fresh page (menu-pulse.css).
 * The menu places it between the sections and the levels, so it passes over the first
 * and under the second.
 * pulse: the pulse ({ x, y, r }: ripple.js, pulseFrom), or null.
 * ref: the wave (both its ripples), so it can be waited for.
 */
export function MenuPulse({ pulse, ref }) {
  if (!pulse) return null;
  const style = { '--px': `${pulse.x}px`, '--py': `${pulse.y}px`, '--pr': `${pulse.r}px` };
  return (
    <div ref={ref} className="menu-pulse" style={style} aria-hidden="true">
      <div className="menu-pulse__clay" />
      <div className="menu-pulse__paper" />
    </div>
  );
}
