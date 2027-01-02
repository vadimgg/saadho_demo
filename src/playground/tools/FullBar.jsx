import { useEffect, useId, useRef, useState } from 'react';
import { useKeysOrPointer } from '#studies/useKeysOrPointer.js';
import { link, write } from './address.js';
import { Comment, useSaid } from './Comment.jsx';
import { FullMenu } from './FullMenu.jsx';
import { callOf, designOf, mainOf, nameOfPart, partOf, saysOf, versionsOf } from './ideas.js';
import { Judge } from './Judge.jsx';
import { nameOf } from './piece.js';
import { nameOfVersion } from './pieces.js';
import { isNew } from './seen.js';
import './full-bar.css';

/**
 * Low in the corner of a whole page (FullPage.jsx), as Studies is on the site's own: a button with the name of the version on show, which opens the list of all
 * (FullMenu.jsx), and beside it the one before and the next one; what one thinks of it (Judge.jsx, Comment.jsx); “Compare” (and then “Back”), and the way
 * to the top of the page or back to what is different. Which design and which part of it one sees is said over it for a moment.
 * tree, ratings: ideas.js, treeOf;  versions: those the arrows go through;  wrong: why a rating isn't kept;  other: what it is compared with;  isBack: one has come to compare;  onJump: to the top, or from it, if there is a way
 * states: its own, where there are several;  isAside: it goes while one scrolls;  leads: where a link of the page would lead
 */
export function FullBar({ ref, piece, tree, ratings, wrong, version, versions, part, other, isBack, isAtTop, states, state, close, isComing, isAside, leads, isOpen, isWriting, onOpen, onShow, onStep, onRate, onWrite, onCompare, onJump, onWheel }) {
  const id = useId();
  const button = useRef(null);
  const hasMenu = piece.versions.length > 1;
  const news = tree.open.flatMap(versionsOf).filter((one) => isNew(piece, one)).length;
  const said = `${piece.name}/${version}`;
  const comments = useSaid(said).length;
  const design = designOf(piece, version);
  const at = partOf(piece, version) ?? (versions.some((one) => partOf(piece, one)) ? part : undefined);
  const isAsIs = version === design && at;
  // Where one is, from the design to what is different
  const way = [(version !== design || isAsIs) && callOf(piece, design), at && nameOfPart(piece, at)].filter(Boolean).join(' › ');
  // A design that stands before its variants is none of them
  const variants = versions.filter((one) => partOf(piece, one));
  const among = variants.length ? variants : versions;
  const says = saysOf(piece, version);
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
    <div className="full-bar tool" ref={ref} data-aside={isAside && !leads && !isOpen && !isWriting ? '' : undefined}>
      {leads && <p className="full-bar__says tool__glass t-meta" role="status">On the site this leads to <a href={leads}>{leads.length > 48 ? `${leads.slice(0, 46)}…` : leads}</a></p>}
      {hasMenu && isOpen && <FullMenu {...{ id, piece, tree, ratings, version, part, onShow, onRate }}>{others}</FullMenu>}
      {hasMenu && isWriting && <Comment id={said} home={piece.homes[0]} name={callOf(piece, version)} onClose={() => onWrite(false)} />}
      {wrong && <p className="full-bar__says tool__glass t-meta" role="status">{wrong}</p>}
      {hasMenu && !isOpen && !isWriting && !leads && (
        <p key={version} className="full-bar__says full-bar__name tool__glass t-meta" aria-hidden="true">
          {way && <span className="full-bar__about tool__quiet">{way}</span>}
          {isAsIs ? 'The page as it is' : callOf(piece, version)}
          {says && !isAsIs && <span className="full-bar__about tool__quiet">{says}</span>}
        </p>
      )}
      <div className="full-bar__pill tool__glass" onWheel={onWheel}>
        {hasMenu ? (
          <>
            <Step name="The one before" sign="tool__chevron tool__chevron--back" onPress={() => onStep(-1)} />
            <button type="button" className="full-bar__open tool__press t-meta" data-coming={isComing || undefined} ref={button} title="All designs" aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} onClick={() => onOpen(!isOpen)}>
              <span className="full-bar__word tool__quiet">Designs</span>
              <span className="full-bar__name-now">{isAsIs ? 'The page as it is' : callOf(piece, version)}</span>
              {among.length > 1 && among.includes(version) && <span className="full-bar__of tool__quiet">{among.indexOf(version) + 1} of {among.length}</span>}
              {news > 0 && <span className="full-bar__new">{news}<span className="full-bar__new-word"> new</span></span>}
            </button>
            <Step name="The next one" sign="tool__chevron" onPress={() => onStep(1)} />
            <Judge className="full-bar__judge" is={ratings[version]} isMain={version === mainOf(piece)} onRate={(is) => onRate(version, is)} />
            <button type="button" className="tool__press t-meta" aria-expanded={isWriting} onMouseDown={stayOnPage} onClick={() => onWrite(!isWriting)}>
              Comment{comments > 0 && <span className="full-bar__new">{comments}</span>}
            </button>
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
