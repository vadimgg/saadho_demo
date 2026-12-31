import { useId, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { parse } from 'yaml';
import intentWords from '/content/forms/mahashivratri-intent.yaml?raw';
import sharedWords from '/content/forms/shared.yaml?raw';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { ChoiceIcon } from '#components/icons/PenIcon.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { usePersonFields } from '#forms/fields/usePersonFields.js';
import { PanelAction } from '#forms/PanelAction.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { prefersReducedMotion } from '#lib/motion.js';
import './request-button.css';

/* The stand-in for the request form (a DRAFT: the document has no questions for it): the site's own words for a name and an email
   (content/forms/shared.yaml), and the word of another application's last button. Nothing is sent. */
const { fields: FIELDS, close: CLOSE } = parse(sharedWords);
const { send: SEND } = parse(intentWords);
const ASKS = ['name', 'email'];
const CONTENT = Object.fromEntries(ASKS.map((key) => [key, FIELDS[key]]));

/** Where "See the three steps" leads. */
const goToPath = () => {
  const path = document.getElementById('path');
  if (!path) return;
  path.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'start' });
};

/**
 * The button "Offer your request for Diksha" and the window it opens: the site's sheet (UnfoldSheet), unfolding out of the button, with the
 * three confirmations, and then the stand-in for the request form on the same sheet. Every design uses this one; it draws only its own signs.
 *
 *   <RequestButton words={words.request} sign={({ isConfirmed, index }) => <MySign on={isConfirmed} />} />
 *
 * words:  words.request (given/words.js)
 * sign:   what stands before each confirmation, in a box of its own (aria-hidden: the checkbox says it). Without it, the site's tick.
 *         `isConfirmed` is whether it is, `index` which of the three. The row is `.request-row`, its sign `.request-row__sign`, and a row that is
 *         confirmed has `data-confirmed`; a design styles them from its own folder
 * onActiveChange(isOpen): called as the window starts to open and as it starts to close, for a page that changes with it
 * The rest (variant, iconAfter, className…) is the Button's.
 *
 * The rows are real checkboxes, each a whole row of at least --tap. "Continue to the request form" can always be focused: pressed before all three are
 * confirmed it marks the rows that are missing (aria-invalid, as the site's forms do) and focuses the first. "See the three steps" closes the window and
 * goes to the element with id="path". After Continue the sheet shows the stand-in: name, email and a last button; that closes the window.
 * Closing, by any way, empties it for the next time.
 */
export function RequestButton({ words, sign, onActiveChange, ...button }) {
  const hydrated = useHydrated();
  const id = useId();
  const titleId = `${id}-title`;
  const introId = `${id}-intro`;
  const formId = `${id}-form`;
  const sheet = useRef(null);
  const label = useRef(null);
  const line = useRef(null);
  const pill = useRef(null);
  const body = useRef(null);
  const faces = { opener: useRef(null), next: useRef(null), send: useRef(null) };
  const turning = useRef(false);
  const leaving = useRef(false);
  const [confirmed, setConfirmed] = useState(() => words.items.map(() => false));
  const [view, setView] = useState('confirm');
  const [isMissing, setIsMissing] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const details = usePersonFields(ASKS);
  const isReady = confirmed.every(Boolean);
  const isForm = view === 'form';

  function open(e) {
    sheet.current?.open({
      button: e.currentTarget,
      label: label.current,
      line: line.current,
      touch: e.nativeEvent.pointerType === 'touch',
    });
  }

  function turn(index) {
    setConfirmed((now) => now.map((is, i) => (i === index ? !is : is)));
    setIsMissing(false);
  }

  /** To the stand-in for the form, on the same sheet. */
  async function goOn() {
    if (turning.current) return;
    turning.current = true;
    const paper = sheet.current;
    const changed = await paper.change(() => {
      flushSync(() => {
        setView('form');
        setIsMissing(false);
      });
      paper.scroll.scrollTop = 0;
    }, { leaving: paper.lines.filter((el) => !el.matches('[data-stay]')), steady: true });
    turning.current = false;
    if (!changed || paper.state !== 'open') return;
    // A finger's keyboard doesn't come up unasked
    const first = matchMedia('(pointer: fine)').matches && body.current.querySelector('[data-first]');
    (first || body.current).focus({ preventScroll: true, ...(!first && { focusVisible: false }) });
  }

  function onSubmit(e) {
    e.preventDefault();
    if (turning.current) return;
    if (!isForm) {
      const missing = confirmed.indexOf(false);
      if (missing < 0) return goOn();
      setIsMissing(true);
      body.current.querySelectorAll('input[type="checkbox"]')[missing].focus();
      return undefined;
    }
    // The stand-in sends nothing: it only closes
    if (details.validate()) sheet.current.close();
    return undefined;
  }

  function onClosed() {
    setConfirmed(words.items.map(() => false));
    setView('confirm');
    setIsMissing(false);
    details.clear();
    if (leaving.current) {
      leaving.current = false;
      goToPath();
    }
  }

  return (
    <>
      <Button
        iconAfter={<ArrowIcon />}
        {...button}
        labelRef={label}
        lineRef={line}
        onClick={open}
        aria-haspopup="dialog"
        aria-controls={id}
        aria-expanded={isActive}
      >
        {words.opener}
      </Button>
      {hydrated && createPortal(
        <UnfoldSheet
          id={id}
          labelledBy={titleId}
          heading={{ id: titleId, text: isForm ? words.opener : words.heading }}
          formId={formId}
          closeLabel={CLOSE}
          controllerRef={sheet}
          onStateChange={(state) => {
            const is = state === 'opening' || state === 'open';
            setIsActive(is);
            onActiveChange?.(is);
          }}
          onClosed={onClosed}
          travel={({ button: pressed }) => [{ el: () => pill.current, from: () => rectOf(pressed), as: 'widen' }]}
          swapWords={() => ({ from: faces.opener.current, to: faces[isForm ? 'send' : 'next'].current })}
          onSubmit={onSubmit}
          footer={
            <>
              <PanelAction
                ref={pill}
                type="submit"
                form={formId}
                face={isForm ? 'send' : 'next'}
                data-ready={String(isForm || isReady)}
                faces={{
                  opener: { label: words.opener, icon: <ArrowIcon />, ref: faces.opener },
                  next: { label: words.button.label, icon: <ArrowIcon />, ref: faces.next },
                  send: { label: SEND, icon: <ArrowIcon />, ref: faces.send },
                }}
              />
              {!isForm && (
                <p className="request-sheet__back t-body-s" data-rise>
                  {words.back.before}{' '}
                  <Button
                    variant="text"
                    plain
                    onClick={() => {
                      leaving.current = true;
                      sheet.current.close();
                    }}
                  >
                    {words.back.link}
                  </Button>{' '}
                  {words.back.after}
                </p>
              )}
            </>
          }
        >
          <div ref={body} className="request-sheet__body" tabIndex={-1}>
            {!isForm ? (
              <div role="group" aria-labelledby={introId} className="request-sheet__confirm">
                <p className="request-sheet__intro t-statement-s" id={introId} data-rise>{words.intro}</p>
                <ul className="request-sheet__rows">
                  {words.items.map(({ title, text }, index) => (
                    <li key={title} data-rise>
                      <label className="request-row" data-confirmed={confirmed[index] || undefined}>
                        <input
                          type="checkbox"
                          name={`confirmed-${index}`}
                          checked={confirmed[index]}
                          aria-invalid={isMissing && !confirmed[index] ? true : undefined}
                          onChange={() => turn(index)}
                          data-first={index ? undefined : ''}
                        />
                        {sign ? (
                          <span className="request-row__sign" aria-hidden="true" data-confirmed={confirmed[index] || undefined}>
                            {sign({ isConfirmed: confirmed[index], index })}
                          </span>
                        ) : (
                          <ChoiceIcon />
                        )}
                        <span className="request-row__words t-body">
                          <span className="request-row__title t-strong">{title}</span>
                          <span className="request-row__text">{text}</span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                <p className={cx('request-sheet__promise', 't-body-s')} data-rise>{words.promise}</p>
              </div>
            ) : (
              <PersonFields id={id} content={CONTENT} asks={ASKS} {...details} first />
            )}
          </div>
        </UnfoldSheet>,
        document.body,
      )}
    </>
  );
}
