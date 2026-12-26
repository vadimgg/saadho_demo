import { createRef, useMemo } from 'react';
import { cx } from '#lib/cx.js';
import { useUnfoldSheet } from './useUnfoldSheet.js';
import './unfold-sheet.css';

/**
 * The sheet of paper a form opens on: a modal dialog that unfolds from the button that was pressed
 * and folds back into it, glides to fit what is on it, and on a phone stands at the foot of the
 * screen, where it can be pulled down. It knows nothing of what it holds.
 *
 * heading:  { id, text, variant?: 'label', hidden?, ref? }; when: a quiet line under it
 * footer:   what stands under the scrolling part (PanelAction)
 * list:     it holds a long list, which keeps clear of the title as it scrolls
 * wide:     it lies across the page, in its middle under the header, and not on its button: for a sheet that
 *           holds columns. On a narrow screen it stands at the foot as every other
 * busy, error: the form is on its way, or couldn't be sent
 * controllerRef: given the sheet's controls (UnfoldMotion): open(anchor), close(), change(edit)…
 * The rest is its motion:
 *   travel(anchor)  what goes along with the paper: [{ el, from, as: 'move' | 'widen' | 'stretch' }]
 *   bare            its button is words without a body, so the paper appears around them
 *   swapWords()     { from, to }: the button's words turning into others on the way
 *   onStateChange(state) 'opening' | 'open' | 'closing' | 'closed'; onClosed(); onWidth(): it was
 *                   given another width, before its height is measured
 */
export function UnfoldSheet({
  id, labelledBy, heading, when, closeLabel, formId, list, wide, busy, error, onSubmit, footer, children, controllerRef, ...motion
}) {
  const parts = useMemo(() => Object.fromEntries(
    ['dialog', 'air', 'lift', 'shadow', 'window', 'card', 'head', 'closeButton', 'scroll', 'bodyContent', 'foot']
      .map((key) => [key, createRef()]),
  ), []);
  useUnfoldSheet(parts, controllerRef, { ...motion, wide });
  return (
    <dialog className={cx('hp', list && 'hp--list', wide && 'hp--wide')} id={id} ref={parts.dialog} aria-labelledby={labelledBy}>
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
