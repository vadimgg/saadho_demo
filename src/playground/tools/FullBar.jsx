import { useEffect, useId, useRef, useState } from 'react';
import { useKeysOrPointer } from '#studies/useKeysOrPointer.js';
import { link, write } from './address.js';
import { FullMenu } from './FullMenu.jsx';
import { aboutOf, saysOf, versionsIn } from './ideas.js';
import { nameOf } from './piece.js';
import { nameOfVersion } from './pieces.js';
import { isNew } from './seen.js';
import './full-bar.css';

/**
 * Low in the corner of a whole page (FullPage.jsx), as Studies is on the site's own: a button that opens the list of all its versions
 * (FullMenu.jsx), and beside it the one before and the next one; “Compare” (and then “Back”), and the way to the top of the page or back to what
 * is different. What one sees is said over it for a moment.
 * ideas: ideas.js;  other: what it is compared with;  isBack: one has come to compare;  onJump: to the top, or from it, if there is a way
 * states: its own, where there are several;  isAside: it goes while one scrolls;  leads: where a link of the page would lead
 */
export function FullBar({ ref, piece, ideas, version, other, isBack, isAtTop, states, state, close, isComing, isAside, leads, isOpen, onOpen, onShow, onStep, onCompare, onJump, onWheel }) {
  const id = useId();
  const button = useRef(null);
  const hasMenu = piece.versions.length > 1;
  const news = versionsIn(ideas.open).filter((one) => isNew(piece, one)).length;
  const [about, says] = [aboutOf(piece, version), saysOf(piece, version)];
  useKeysOrPointer(ref);

  // Closed by the keyboard: it is on the button again
  const wasOpen = useRef(isOpen);
  useEffect(() => {
    if (wasOpen.current && !isOpen && (document.activeElement === document.body || ref.current.contains(document.activeElement))) button.current?.focus({ preventScroll: true });
    wasOpen.current = isOpen;
  }, [isOpen, ref]);

  const others = (
    <>
      {states.length > 1 && (
        <span className="full-bar__pick">
          <select
            className="full-bar__list tool__press t-meta"
            aria-label="What it shows"
            value={state}
            onChange={(e) => {
              write({ state: e.target.value });
              // The arrow keys are the versions' again
              e.target.blur();
            }}
          >
            {states.map((one) => <option key={one} value={one}>{nameOf(one)}</option>)}
          </select>
          <span className="tool__chevron full-bar__down" aria-hidden="true" />
        </span>
      )}
      <a className="full-bar__close tool__press t-meta" {...link(close)}>{hasMenu ? 'To the playground' : 'Close'}</a>
    </>
  );
  return (
    <div className="full-bar tool" ref={ref} data-aside={isAside && !leads && !isOpen ? '' : undefined}>
      {leads && <p className="full-bar__says tool__glass t-meta" role="status">On the site this leads to <a href={leads}>{leads.length > 48 ? `${leads.slice(0, 46)}…` : leads}</a></p>}
      {hasMenu && isOpen && <FullMenu {...{ id, piece, ideas, version, onShow }}>{others}</FullMenu>}
      {hasMenu && !isOpen && !leads && (
        <p key={version} className="full-bar__says full-bar__name tool__glass t-meta" aria-hidden="true">
          {nameOfVersion(piece, version)}
          {(about || says) && <span className="full-bar__about tool__quiet">{[about, says].filter(Boolean).join(' · ')}</span>}
        </p>
      )}
      <div className="full-bar__pill tool__glass" onWheel={onWheel}>
        {hasMenu ? (
          <>
            <Step name="The one before" sign="tool__chevron tool__chevron--back" onPress={() => onStep(-1)} />
            <button type="button" className="full-bar__open tool__press t-meta" data-coming={isComing || undefined} ref={button} aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} onClick={() => onOpen(!isOpen)}>
              Designs{news > 0 && <span className="full-bar__new">{news}<span className="full-bar__new-word"> new</span></span>}
            </button>
            <Step name="The next one" sign="tool__chevron" onPress={() => onStep(1)} />
            {other && (
              <button
                type="button"
                className="full-bar__compare tool__press t-meta"
                title={`${isBack ? 'Back to' : 'Compare with'} “${nameOfVersion(piece, other)}”`}
                onMouseDown={stayOnPage}
                onClick={onCompare}
              >
                {isBack ? 'Back' : 'Compare'}
              </button>
            )}
            {onJump && <Step name={isAtTop ? 'To what is different' : 'To the top of the page'} sign={`tool__chevron full-bar__${isAtTop ? 'to-part' : 'to-top'}`} onPress={onJump} />}
          </>
        ) : others}
      </div>
      <p className="visually-hidden" role="status">{nameOfVersion(piece, version)}</p>
    </div>
  );
}

/** A mouse's press leaves the keyboard on the page, where it scrolls. */
const stayOnPage = (e) => e.preventDefault();
const Step = ({ name, sign, onPress }) => (
  <button type="button" className="full-bar__step tool__press" aria-label={name} title={name} onMouseDown={stayOnPage} onClick={onPress}>
    <span className={sign} aria-hidden="true" />
  </button>
);
