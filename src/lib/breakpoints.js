/*
  Breakpoints that script needs to know about.
*/

/**
 * Narrow screens always use the navigation's compact layout (logo · Sign in · ☰, the phone menu and
 * the bottom bar). This is its only definition: useNavLayout combines it with whether the
 * full header fits, and the CSS follows the result (data-nav-layout on <html>), not a
 * media query of its own.
 */
export const NAV_COMPACT = '(max-width: 1023px)';

/**
 * A phone on its side: too short a screen to give up its foot, so the bottom bar steps aside
 * (the menu holds every shortcut) and the header's ☰ is the way into the menu. The bar's CSS
 * asks the same, as `(max-height: 520px)`.
 */
export const TABBAR_HIDDEN = '(max-height: 520px)';

/**
 * A screen held upright and narrow: a page's opening sets its words lower (page-hero.css), and a
 * form's sheet stands at the foot of the screen, where a finger can pull it down. Their CSS asks
 * the same.
 */
export const STACKED = '(max-width: 860px) and (min-height: 521px), (max-width: 600px)';

/**
 * A phone: the footer folds its columns of links behind a control (components/footer). The
 * footer's CSS asks the same, as `(max-width: 560px)`.
 */
export const FOOTER_FOLDED = '(max-width: 560px)';

/**
 * Wide enough for a program page's sections to stand in two columns or rows (the head beside
 * the text, three experiences side by side): a laptop. The sections' CSS asks the same, as
 * `(min-width: 64rem)`; narrower, they are one column, as on a phone.
 */
export const SECTION_SPLIT = '(min-width: 64rem)';

/**
 * Archive: used only by the archived ScheduleBand and ScheduleRows (src/archive/program/schedule/).
 * Wide enough for a schedule's batches to stand side by side (components/program/schedule),
 * so none is hidden behind a choice; narrower, they are chosen with tabs.
 */
export const SCHEDULE_SPREAD = '(min-width: 880px)';
