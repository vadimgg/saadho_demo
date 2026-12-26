import './rising-title.css';

/**
 * A section's title whose lines rise softly, one after another, each out of an invisible line
 * just under it, as the numeral window gallery's section arrives (GalleryWindowNumeral; the
 * timing is useRisingLines'). It goes inside the heading (SectionHead's `title`), which gives
 * it its role.
 *
 * Waiting, it is there but unseen; rising, the real title is read from a hidden copy, while
 * the lines the eye sees are hidden from screen readers; then it is the plain title again.
 * Under reduced motion (never split) it fades in whole.
 *
 * titleRef: useRisingLines' ref (this root)
 * text:     the title
 * phase, lines: what useRisingLines returned
 */
export function RisingTitle({ titleRef, text, phase, lines }) {
  return (
    <span ref={titleRef} className="rising-title" data-phase={phase}>
      {phase === 'rising' ? (
        <>
          <span className="visually-hidden">{text}</span>
          <span aria-hidden="true">
            {lines.map((line, i) => (
              <span key={i} className="rising-title__line" style={{ '--line': i }}>
                <span className="rising-title__words">{line}</span>
              </span>
            ))}
          </span>
        </>
      ) : (
        text
      )}
    </span>
  );
}
