import { LOGO_PATH, LOGO_VIEWBOX, MARK_PATH, MARK_VIEWBOX } from '#components/icons/logoPaths.js';

/** The Saadho wordmark. Colour comes from CSS `color`. */
export function Logo({ title = 'Saadho', className, ...rest }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} role="img" aria-label={title} {...rest}>
      <path fill="currentColor" fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}

/** The meditating figure from the wordmark, used as a quiet ornament. */
export function Mark({ className, ...rest }) {
  return (
    <svg viewBox={MARK_VIEWBOX} className={className} aria-hidden="true" {...rest}>
      <path fill="currentColor" fillRule="evenodd" d={MARK_PATH} />
    </svg>
  );
}
