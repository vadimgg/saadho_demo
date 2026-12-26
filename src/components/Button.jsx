import { cx } from '#lib/cx.js';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import './button.css';

/**
 * variant: primary | secondary | tint (clay wash in a clay outline: Donate) | light (on photos) | cream (on dark) | text
 *          (text draws its own hairline, InkLine)
 * iconAfter: usually <ArrowIcon />, which leans forward on hover
 * faces / face: alternate contents keyed by name, with the active key in `face`.
 * size: md | sm
 * pour / poured: (tint) clay can pour into the pill from the top, its leading edge the
 *   logo's wave, turning the word cream where it reaches; `poured` fills it. Donate, in
 *   the header (as its panel opens) and the phone menu (as you tap it). Parents may set
 *   its pace: --pour-in, --pour-out (button.css).
 * Renders an <a> when `href` is given, otherwise a <button>.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  href,
  icon,
  iconAfter,
  faces,
  face,
  labelRef,
  lineRef,
  pour = false,
  poured = false,
  className,
  children,
  ...rest
}) {
  // The label role's small capitals (.t-label), as the header's links
  const cls = cx('btn', 't-label', `btn--${variant}`, `btn--${size}`, faces && 'btn--faces', pour && poured && 'is-poured', className);
  const inner = (
    <>
      {faces ? Object.entries(faces).map(([key, entry]) => (
        <span
          key={key}
          ref={entry.ref}
          className={cx('btn__face', key === face && 'is-on')}
          aria-hidden={key !== face || !entry.label}
        >
          {entry.label && <span className="btn__label">{entry.label}</span>}
          {entry.icon}
        </span>
      )) : (
        <>
          {icon}
          <span className="btn__label" ref={labelRef}>{children}</span>
          {iconAfter}
        </>
      )}
      {variant === 'text' && <InkLine ref={lineRef} />}
      {/* The clay pour: a clay layer carrying its own cream word (button.css) */}
      {pour && (
        <span className="btn__pour" aria-hidden="true">
          <span>
            <span>{children}</span>
          </span>
        </span>
      )}
    </>
  );
  return href ? (
    <a className={cls} href={href} {...rest}>
      {inner}
    </a>
  ) : (
    <button type="button" className={cls} {...rest}>
      {inner}
    </button>
  );
}
