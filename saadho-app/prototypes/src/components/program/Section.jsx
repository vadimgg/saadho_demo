import { cx } from '../../lib/cx.js';
import { headingId } from './SectionHead.jsx';
import './section.css';

/**
 * The shell every content section of a program page renders through: the <section> with its
 * id (the content's own, so it can be linked to) named by its heading, the page's gutters
 * and the section padding.
 *
 * surface: 'paper' (the page) | 'sand' (a quieter band) | 'dawn' (the warm paper the dawn
 *          paintings come to) | 'night' (dark, and `data-nav="dark"`
 *          so the header and bottom bar turn light over it). Children read the section's
 *          colours (--section-ink, --section-ink-2, --section-accent, --section-line).
 * column:  keeps the content in one centred column of reading width (--measure); a variant
 *          that lays its content wider passes false.
 * ground:  (Archive: only the gold-on-teal lists use it, src/archive/program/list/designs.js; no live
 *          section lays a ground.) optional texture (its src) laid over the section's surface, repeated across. The
 *          surface still sets the colours the parts read, so a dark texture goes with
 *          'night'.
 * groundBlend: how the texture meets the page (section.css):
 *          'page' (the default): its top and foot dissolve like a wash's edge into the surfaces
 *            before and after it, in place of the section's own colour; on a dark one the
 *            header turns light only where it is solid, not over its dissolving edges
 *          'surface': the section keeps its borders and colour, and the texture fades into
 *            that colour at its top and foot
 *          'pool': the same, the texture held in a soft pool round the section's middle
 *          'fill': the texture fills the section to its borders, which meet the page at a line
 * foot:    a painting laid along the section's foot from edge to edge, behind its content (the
 *          dawn's mountains under a poem), `{ src }`: its top dissolves into the surface it is
 *          painted on, and its foot settles into the surface after the section. The section
 *          keeps room at its foot for the painting's lowest part, so no words stand on it
 *          (--foot-h, --foot-room: section.css). With a `focus` (as a backdrop's, `{ x, y }`),
 *          the painting is framed on it across, and the room reaches up to just above it, so
 *          its subject (a sun risen high in the sky) lies clear under the words. With a size
 *          (`width`, `height`), its band takes the painting's shape where the screen is wide,
 *          never taller than the design's band (--foot-h), never lower than a phone's floor
 *          (--foot-floor), so a wide painting lies low on a laptop. Decorative.
 * runsOn:  its foot runs on into the section after it (a painting dissolving into that
 *          section's surface, as the night's daybreak into the poem's paper), so the breath
 *          between them is already there: the section after keeps half its top padding.
 */
export function Section({ id, surface = 'paper', column = true, ground, groundBlend = 'page', foot, runsOn = false, className, children }) {
  const dark = surface === 'night';
  const open = Boolean(ground) && groundBlend === 'page';
  // Prototype: ?breaks=wave-line | wave-double (App.jsx), the turn between surfaces as a wave
  const breaks = document.documentElement.dataset.breaks;
  return (
    <section
      id={id}
      aria-labelledby={headingId(id)}
      className={cx(
        'program-section',
        `program-section--${surface}`,
        ground && 'program-section--grounded',
        ground && `program-section--ground-${groundBlend}`,
        foot && 'program-section--footed',
        foot?.focus && 'program-section--foot-focused',
        foot?.width && 'program-section--foot-shaped',
        runsOn && 'program-section--runs-on',
        className,
      )}
      style={{
        ...(ground && { '--section-ground': `url("${ground}")` }),
        // Where the foot's subject is: across, as a position; down, as a share of its height
        ...(foot?.focus && { '--foot-x': foot.focus.x, '--foot-top': parseFloat(foot.focus.y) / 100 }),
        ...(foot?.width && { '--foot-shape': foot.height / foot.width }),
      }}
      data-nav={dark && !open ? 'dark' : undefined}
    >
      {breaks && <WaveEdge kind={breaks} />}
      {open && dark && <span className="program-section__ground-mark" data-nav="dark" aria-hidden="true" />}
      {/* Fetched with the page at low priority, so it is never late, however fast the reader comes to it */}
      {foot && <img className="program-section__foot" src={foot.src} alt="" fetchPriority="low" decoding="async" aria-hidden="true" />}
      <div className="container">
        <div className={cx('program-section__body', column && 'program-section__body--column')}>{children}</div>
      </div>
    </section>
  );
}
