import { createRef, useMemo } from 'react';
import { cx } from '../../lib/cx.js';
import { useUnfoldSheet } from './useUnfoldSheet.js';
import './unfold-sheet.css';

export function UnfoldSheet({
  id, labelledBy, heading, when, closeLabel, formId, busy, error, onSubmit, footer, children, controllerRef, ...motion
}) {
  const parts = useMemo(() => Object.fromEntries(
    ['dialog', 'air', 'lift', 'shadow', 'window', 'card', 'head', 'closeButton', 'scroll', 'bodyContent', 'foot']
      .map((key) => [key, createRef()]),
  ), []);
  useUnfoldSheet(parts, controllerRef, motion);
  return (
    <dialog className="hp" id={id} ref={parts.dialog} aria-labelledby={labelledBy}>
      <div className="hp__air" ref={parts.air} aria-hidden="true" />
      <div className="hp__lift" ref={parts.lift}>
        <div className="hp__shadow" ref={parts.shadow} />
        <div className="hp__window" ref={parts.window}>
          <div className="hp__card" ref={parts.card}>
            <div className="hp__head" ref={parts.head}>
              <span className="hp__grip" aria-hidden="true" />
              <button
                type="button"
                className="hp__close"
                ref={parts.closeButton}
                aria-label={closeLabel}
                onClick={() => controllerRef.current.close()}
                data-rise
                data-stay
              >
                <svg viewBox="0 0 18 18" aria-hidden="true">
                  <path d="M2.6 3.2Q8.2 7.6 15.2 15M15.4 3Q9.4 8.4 2.8 15.2" />
                </svg>
              </button>
              <h2
                id={heading.id}
                ref={heading.ref}
                hidden={heading.hidden}
                className={cx('hp__title', heading.variant === 'label' ? 't-label' : 't-heading')}
                data-rise
                data-stay
              >
                {heading.text}
              </h2>
              {when && <p className="hp__when t-body-s" data-rise>{when}</p>}
            </div>
            <div className="hp__scroll" ref={parts.scroll}>
              <div ref={parts.bodyContent}>
                <form id={formId} onSubmit={onSubmit} noValidate aria-busy={busy || undefined} inert={busy}>
                  {children}
                  {error && <p className="hp__error t-meta" role="alert">{error}</p>}
                </form>
              </div>
            </div>
            <div className="hp__foot" data-stay ref={parts.foot}>{footer}</div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
