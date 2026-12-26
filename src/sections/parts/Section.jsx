import { cx } from '#lib/cx.js';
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
 * style:   custom properties a design sets on its section from its content (a painting's night).
 */
export function Section({ id, surface = 'paper', column = true, foot, runsOn = false, className, style, children }) {
  return (
    <section
      id={id}
      aria-labelledby={headingId(id)}
      className={cx(
        'program-section',
        `program-section--${surface}`,
        foot && 'program-section--footed',
        foot?.focus && 'program-section--foot-focused',
        foot?.width && 'program-section--foot-shaped',
        runsOn && 'program-section--runs-on',
        className,
      )}
      style={{
        // Where the foot's subject is: across, as a position; down, as a share of its height
        ...(foot?.focus && { '--foot-x': foot.focus.x, '--foot-top': parseFloat(foot.focus.y) / 100 }),
        ...(foot?.width && { '--foot-shape': foot.height / foot.width }),
        ...style,
      }}
      data-nav={surface === 'night' ? 'dark' : undefined}
    >
      {/* Fetched with the page at low priority, so it is never late, however fast the reader comes to it */}
      {foot && <img className="program-section__foot" src={foot.src} alt="" fetchPriority="low" decoding="async" aria-hidden="true" />}
      <div className="container">
        <div className={cx('program-section__body', column && 'program-section__body--column')}>{children}</div>
      </div>
    </section>
  );
}
