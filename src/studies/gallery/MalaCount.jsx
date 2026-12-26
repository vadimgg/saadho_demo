import { cx } from '#lib/cx.js';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { useMalaPass } from './useMalaPass.js';
import './mala-count.css';

// Up to this many photos, each is a bead on the thread (on a phone, about as many as its width
// holds with air between them); past it, one bead slides along the thread and the figures carry
// the count
const STRUNG_AT_MOST = 24;

/** How far along the light's way from bead `from` to bead `to` bead `i` lies, from 0 to 1. */
const passOf = (i, from, to) => (to === from ? 0 : Math.min(Math.max((i - from) / (to - from), 0), 1));

/**
 * Where the reader is in a gallery, as a mala: one rudraksha bead a photo (the Ornament's bead)
 * on a thread hanging in a very slight arc (the brush's InkLine, whose wave sags like a held
 * string), held between the two brush arrows (StepButton) as between two hands, and under its
 * lowest point the figures, small: 3 / 6. The first bead is the guru bead, a little larger.
 * The bead of the photo on show is lit gold in a soft glow of lamplight; those before it are
 * warm, the thread to it lit; those ahead are dim.
 *
 * Moving, the light passes along the thread from the old bead to the new, warming (or, going
 * back, dimming) each bead as it reaches it, and the new one swells a little as the light
 * settles on it. Past STRUNG_AT_MOST photos the beads would crowd: there is one thread, with a
 * single lit bead sliding along it, and the figures carry the count. The mala is strung once as
 * the gallery arrives: the thread drawn from the first hand to the last, each bead put down as
 * the brush passes it. Reduced motion: nothing slides or swells; the light simply changes.
 *
 * Its width is the beads' (a pitch each, and a little thread to each hand), and narrows with
 * the room it has: the beads come closer and smaller, never past their row (mala-count.css).
 * The beads and figures are for the eye: the arrows are the controls, and the gallery tells a
 * screen reader where it is (GalleryStatus). It takes the section's colours.
 *
 * at:      the photo on show, from 0
 * count:   how many there are
 * onStep:  (dir) => void, dir -1 or 1
 * strung:  whether the gallery has arrived, so the mala is strung
 * still:   whether it arrived unseen and the reader hasn't moved yet: strung at once
 * onHint:  (dir) => void: -1 or 1 while an arrow that goes that way is under the pointer or
 *          has focus, 0 when neither (WindowStage's `hint`)
 */
export function MalaCount({ at, count, onStep, strung, still, onHint, className }) {
  const from = useMalaPass(at);
  const beads = count <= STRUNG_AT_MOST;
  // An arrow under the hand or the keyboard's focus says which way it would go
  const hand = (dir) => ({
    onPointerEnter: () => onHint?.(dir),
    onPointerLeave: () => onHint?.(0),
    onFocus: () => onHint?.(dir),
    onBlur: () => onHint?.(0),
  });

  return (
    <div className={cx('mala-count', strung && 'is-strung', className)} data-arrived={still ? 'still' : undefined}>
      <div className="mala-count__row">
        <StepButton dir={-1} label="Previous" onClick={() => onStep(-1)} disabled={at === 0} {...hand(-1)} />
        <div
          className="mala-count__mala"
          data-mode={beads ? 'beads' : 'slide'}
          style={{ '--mala-n': count, '--mala-at': at }}
          aria-hidden="true"
        >
          <span className="mala-count__string">
            <InkLine className="mala-count__thread" />
            <InkLine className="mala-count__thread mala-count__thread--told" />
          </span>
          <span className="mala-count__light" />
          {beads ? (
            Array.from({ length: count }, (_, i) => (
              <span
                key={i}
                className="mala-count__seat"
                data-state={i < at ? 'told' : i === at ? 'at' : 'ahead'}
                data-guru={i === 0 || undefined}
                style={{ '--i': i, '--pass': passOf(i, from, at) }}
              >
                <Ornament className="mala-count__bead" name="bead" drawn={strung} />
              </span>
            ))
          ) : (
            <span className="mala-count__seat mala-count__seat--slide" data-state="at">
              <Ornament className="mala-count__bead" name="bead" drawn={strung} />
            </span>
          )}
        </div>
        <StepButton dir={1} label="Next" onClick={() => onStep(1)} disabled={at === count - 1} {...hand(1)} />
      </div>
      <p className="mala-count__figures t-label" style={{ '--digits': String(count).length }} aria-hidden="true">
        {/* Drawn anew as it changes, so the new figure fades in (base.css's .arrive) */}
        <span key={at} className="mala-count__at arrive">
          {at + 1}
        </span>
        <span className="mala-count__of"> / {count}</span>
      </p>
    </div>
  );
}
