import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useScrollLock } from '../../../lib/hooks.js';
import { cx } from '../../../lib/cx.js';
import { afterTransitions } from '../../../lib/motion.js';
import { useNavContent } from '../navContent.js';
import { rippleGeometry } from './ripple.js';
import { useMenuSteps } from './useMenuSteps.js';
import { usePulseExit } from './usePulseExit.js';
import { MenuRoot } from './MenuRoot.jsx';
import { MenuPulse } from './MenuPulse.jsx';
import { AccountLevel, SectionLevel, SignInLevel } from './MenuLevels.jsx';
import './menu.css';

/**
 * Full-screen menu for phones and tablets, opened by ☰ or the bottom bar's Menu.
 *
 * One quiet, centred list at a time, like a book's contents page:
 *   first   the sections in the light serif, with air between them (no lines, no
 *           chevrons), resting in the middle of the page; Donate and the account at the foot.
 *   then    tap one and the word stays: everything else fades as it travels up to head
 *           its level; the logo's wave opens beneath it, pointing down, as its pages
 *           unfold (tap the word again to fold it all away), then its photo
 *           prints onto the paper along the bottom edge, opening in black and white as
 *           colour blooms from the face (the header's panel, stacked). Back plays it all
 *           in reverse (useMenuSteps).
 *   Donate  tap the pill and its clay spills out as a wave over the menu, as the menu
 *           spread from ☰, the paper close behind it; on the fresh page its name fades
 *           in, its wave opens, its pages unfold, then its photo (useMenuSteps, pulse).
 *           Without pages of its own, Donate is a link: the same wave leaves a fresh page,
 *           and then its page opens as the menu closes (usePulseExit).
 * Sign in and My Sadhana Space at the foot open their own level at the same pace:
 * the quick sign-in (number → one-time code), or who you are, your pages and Sign out.
 * The bottom bar steps away while the menu is open.
 *
 * The menu opens as a ripple from the button you pressed, like the drop in the logo's
 * mark falling onto its waves, and drains back into it on close (from the design in
 * saadho-animations/menu). The lines rise in once the ripple has passed them.
 *
 * What it shows comes from the navigation content (useNavContent), the same that drives
 * the header. The levels: MenuRoot, then a SectionLevel for each section with pages and
 * for Donate, AccountLevel and SignInLevel (MenuLevels.jsx),
 * each inside a MenuLevel. This shell holds the ripple, the scroll lock, Esc, focus, and
 * the steps between levels.
 *
 * origin: { x, y, size } of the button pressed (default: the header's ☰).
 * view / onViewChange: the level on show (null: the sections; a section's key or Donate's;
 *   'signin'; 'account'), held by the app (the menu's own foot opens 'signin' and 'account').
 * live: Sunday's doors are open; a small clay "Live" sits beside Satsang.
 * active / activeHref: the current page's section key, and its own address (its line is
 *   marked in its section's level).
 * feature: { session, status } puts the next Satsang above the foot (preview: ?menu=next).
 * returnFocusRef: where focus goes back to when the menu closes from inside (the ☰, or the
 *   bottom bar's Menu where the header shows no ☰ at rest).
 * onPulse(pulse | null): Donate's pulse began (ripple.js, pulseFrom: where, how far, at
 *   what pace) or ended, so the header can turn its marks cream as the clay passes them.
 *
 * Focus: opening moves it onto the menu (then Tab walks its lines); moving between
 * levels it follows you in (to the level's name) and back out (to what opened it);
 * closing returns it to the button that opens it (returnFocusRef). The page behind is inert
 * meanwhile (App.jsx).
 */
export function MenuOverlay({
  open,
  origin,
  onClose,
  view,
  onViewChange,
  feature,
  live,
  active,
  activeHref,
  user,
  onSignIn,
  onSignOut,
  returnFocusRef,
  onPulse,
}) {
  const nav = useNavContent();
  const root = useRef(null);
  const scroller = useRef(null);
  // What takes focus between levels: each level's name (head:key) and, among the
  // sections, what opens it (open:key), handed over by MenuLevel and MenuRoot as refs
  const focusables = useRef(new Map());
  const focusRef = useCallback(
    (id) => (el) => {
      if (el) focusables.current.set(id, el);
      else focusables.current.delete(id);
    },
    [],
  );
  useScrollLock(open);
  const steps = useMenuSteps({ open, view, scroller });
  const exit = usePulseExit({ open, scroller, onNavigate: onClose });

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Closing returns to the sections, once the ripple has drained away (menu.css)
  useEffect(() => {
    if (open) return;
    let live = true;
    afterTransitions(root.current).then(() => live && onViewChange(null));
    return () => {
      live = false;
    };
  }, [open, onViewChange]);

  // The ripple: a circle centred on the button, scaled from the button's size to past the
  // farthest corner. Set in the same render as `open`, so it always starts at the button.
  const { o, R } = rippleGeometry(origin);
  const rippleStyle = { '--rx': `${o.x}px`, '--ry': `${o.y}px`, '--rr': `${R}px` };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Opening, focus moves onto the menu; closing from inside, back to its button (before the
  // menu turns inert, which would drop it)
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => root.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [open]);
  useLayoutEffect(() => {
    if (!open && root.current?.contains(document.activeElement)) returnFocusRef?.current?.focus({ preventScroll: true });
  }, [open, returnFocusRef]);

  // Donate's pulse, opening its level or leaving for its page, for the header (before the
  // paint, so the two start together)
  const levelPulse = steps.step?.pulse ?? null;
  const pulse = levelPulse ?? exit.pulse;
  useLayoutEffect(() => {
    onPulse?.(pulse);
  }, [pulse, onPulse]);

  // Focus follows you in and back out
  const go = (key) => {
    const from = view;
    steps.plan(from, key, key && focusables.current.get(`open:${key}`));
    onViewChange(key);
    requestAnimationFrame(() => focusables.current.get(key ? `head:${key}` : `open:${from}`)?.focus({ preventScroll: true }));
    scroller.current?.scrollTo({ top: 0 });
  };
  const back = () => go(null);

  // Signing in or out: return to the sections first, then change the account once the
  // level we left has faded, so it never vanishes mid-way (the foot settles in later
  // anyway). Not cancelled by moving on: the sign-in or -out always lands.
  const swapAfterBack = useRef(null);
  const backThen = (fn) => {
    swapAfterBack.current = { fn, from: view };
    back();
  };
  useEffect(() => {
    const swap = swapAfterBack.current;
    if (!swap || view !== null) return;
    swapAfterBack.current = null;
    // (the level by its id: menu-<key>, the menu's own naming)
    afterTransitions(document.getElementById(`menu-${swap.from}`)).then(() => mounted.current && swap.fn());
  }, [view]);

  return (
    <>
      {/* The ripple's fine edge, just outside the menu's widening circle (menu.css) */}
      <div className={cx('menu-rim', open && 'is-open')} style={rippleStyle} aria-hidden="true" />
      <div
        id="site-menu"
        ref={root}
        className={cx('menu', open && 'is-open')}
        style={levelPulse ? { ...rippleStyle, '--head-at': `${levelPulse.headAt}ms` } : rippleStyle}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        tabIndex={-1}
        data-step={steps.step?.dir}
        data-pulse={levelPulse ? '' : undefined}
      >
        <div className="menu__scroll" ref={scroller}>
          <div className="menu__inner">
            <MenuRoot
              view={view}
              active={active}
              live={live}
              feature={feature}
              user={user}
              go={go}
              openerRef={focusRef}
              word={steps.word}
              exitLink={exit.link}
              onNavigate={onClose}
            />
            {/* Donate's pulse: between the sections and the levels, so it passes over the first */}
            <MenuPulse pulse={pulse} ref={exit.waveRef} />
            {/* Every section with pages, and Donate: the same content as the header's panels.
                A section's name travels up from the sections; Donate's fades in after its pulse. */}
            {nav.panels.map((s) => (
              <SectionLevel
                key={s.key}
                section={s}
                current={activeHref}
                shown={view === s.key}
                open={open}
                word={steps.word(s.key, 'level', { pulse: s.key === nav.donate?.key })}
                clay={active === s.key || s.key === nav.donate?.key}
                headRef={focusRef(`head:${s.key}`)}
                onBack={back}
                onNavigate={onClose}
              />
            ))}
            {user ? (
              <AccountLevel
                user={user}
                shown={view === 'account'}
                headRef={focusRef('head:account')}
                onBack={back}
                onNavigate={onClose}
                onSignOut={() => backThen(() => onSignOut?.())}
              />
            ) : (
              <SignInLevel
                shown={view === 'signin'}
                headRef={focusRef('head:signin')}
                onBack={back}
                onSignedIn={(contact) => backThen(() => onSignIn?.(contact))}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
