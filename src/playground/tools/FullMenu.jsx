import { useEffect, useRef, useState } from 'react';
import { stillAt, useMadeStills } from '../../board/madeStills.js';
import { asItIs, callOf, kindOfPart, lieOf, madeFrom, mainOf, nameOfPart, only, partOf, saysOf, versionsOf } from './ideas.js';
import { Judge } from './Judge.jsx';
import { nearest } from './nearest.js';
import { nameOfVersion } from './pieces.js';
import { isNew } from './seen.js';
import './full-menu.css';

const PLACES = { open: 'Designs', earlier: 'Earlier designs', archive: 'Archive' };
const SEEN = {
  all: ['All', () => true],
  good: ['Good', (is) => is === 'good'],
  unjudged: ['Not judged yet', (is) => !is],
};

/**
 * All versions of a whole page (FullPage.jsx) in their order (ideas.js). At the left are the designs, and under the one that is open what was changed in it;
 * at the right the variants of that, each with its small picture, taken where it is different (src/board/stills.js), beside the page as it
 * is. “Earlier designs” and the archive are two more lines at the left, and hold the same. It opens where one is. A press on a picture shows that version.
 * Where no design has variants there is nothing at the left.
 * tree, ratings: ideas.js, treeOf;  part: the part one is at on a design;  onShow(version, part);  onRate(version, is);  children: what stands at the foot
 */
export function FullMenu({ id, piece, tree, ratings, version, part, onShow, onRate, children }) {
  const made = useMadeStills();
  const list = useRef(null);
  const [seen, see] = useState('all');
  const shownTree = Object.fromEntries(Object.entries(tree).map(([place, nodes]) => [place, seen === 'all' ? nodes : only(nodes, (one) => SEEN[seen][1](ratings[one]))]));
  const areListed = tree.open.some(({ parts }) => parts.length);
  // Where one is, until another line is pressed: { place, design, part };  without a design, all that lie there
  const whereOneIs = () => {
    const { place, node } = lieOf(piece, tree, version);
    const own = partOf(piece, version) ?? (node?.parts.some((one) => one.part === part) ? part : undefined);
    return node?.parts.length ? { place, design: node.design, part: own ?? node.parts[0].part } : { place, ...(place === 'open' && areListed && { design: node?.design }) };
  };
  const [asked, goTo] = useState(whereOneIs);
  // The last of it was brought back
  const at = tree[asked.place].length ? asked : whereOneIs();
  const node = shownTree[at.place].find(({ design }) => design === at.design);
  const hasList = areListed || tree.earlier.length > 0 || tree.archive.length > 0;

  // The one on show is in sight, and the keyboard on it
  useEffect(() => {
    const one = list.current.querySelector('.full-menu__to[aria-current]') ?? list.current.querySelector('.full-menu__to');
    one?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    one?.focus({ preventScroll: true });
    list.current.querySelector('.full-menu__line[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
  }, []);

  // What was pressed has gone elsewhere: the keyboard stays in the menu
  useEffect(() => {
    if (document.activeElement === document.body) list.current.querySelector('.full-menu__to, .full-menu__line')?.focus({ preventScroll: true });
  }, [ratings]);

  const onKeyDown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || !e.target.matches('button')) return;
    const to = nearest([...list.current.querySelectorAll('button')].filter((one) => one.offsetParent), e.target, e.key);
    if (to === undefined) return;
    e.preventDefault();
    to?.focus();
  };
  const newsIn = (versions) => versions.filter((one) => isNew(piece, one)).length;
  const lineOf = ({ key, to, name, number, news, picture, isInner, isOpen, isGood }) => {
    const isAt = !isOpen && to.place === at.place && to.design === at.design && to.part === at.part;
    return (
      <button key={key} type="button" className="full-menu__line t-meta" data-inner={isInner || undefined} aria-current={isAt ? 'true' : undefined} data-open={isOpen || undefined} onClick={() => goTo(to)}>
        {picture && <img className="full-menu__small" src={picture} alt="" decoding="async" />}
        <span className="full-menu__name">{name}</span>
        {isGood && <span className="full-menu__marked">Good</span>}
        {news > 0 && <span className="full-menu__marked">{news} new</span>}
        {number > 0 && <span className="full-menu__number tool__quiet">{number}</span>}
      </button>
    );
  };
  /** A design, and under the one that is open what was changed in it. */
  const designLines = (place, { design, parts }, isInner) => [
    lineOf({
      key: design,
      to: { place, design, part: parts[0]?.part },
      name: callOf(piece, design),
      number: parts.reduce((sum, { variants }) => sum + variants.length, 0),
      news: at.design === design ? 0 : newsIn(parts.flatMap(({ variants }) => variants)),
      picture: !isInner && stillAt(made, piece.name, design),
      isInner,
      isGood: ratings[design] === 'good',
      // (One of its parts is where one is)
      isOpen: at.place === place && at.design === design && parts.length > 0,
    }),
    ...(at.place === place && at.design === design ? parts : []).map(({ part: one, variants }) => lineOf({ key: `${design} ${one}`, to: { place, design, part: one }, name: nameOfPart(piece, one), number: variants.length, news: newsIn(variants), isInner: true })),
  ];

  const tileOf = (one, { picture = one, name = callOf(piece, one), says = saysOf(piece, one), from, variants, asIs } = {}) => {
    const src = stillAt(made, piece.name, picture) ?? stillAt(made, piece.name, one);
    const rating = ratings[one];
    return (
      <li key={one} className="full-menu__one" data-rating={asIs ? undefined : rating}>
        <button type="button" className="full-menu__to t-meta" title={nameOfVersion(piece, one)} aria-current={one === version && (!asIs || part === asIs || !part) ? 'true' : undefined} onClick={() => onShow(one, asIs)}>
          <span className="full-menu__picture">{src && <img src={src} alt="" loading="lazy" decoding="async" />}</span>
          <span className="full-menu__words">
            <span className="full-menu__called">{name}</span>
            {!asIs && rating && rating !== 'archive' && <span className="full-menu__marked"> {rating === 'good' ? 'Good' : 'Not'}</span>}
            {isNew(piece, one) && <span className="full-menu__marked"> New</span>}
            {says && <span className="full-menu__says tool__quiet">{says}</span>}
            {from && <span className="full-menu__says tool__quiet">From “{callOf(piece, from)}”</span>}
          </span>
        </button>
        {variants > 0 && <button type="button" className="full-menu__more tool__press t-meta" onClick={() => goTo({ place: at.place, design: one, part: shownTree[at.place].find(({ design }) => design === one).parts[0].part })}>{variants === 1 ? 'One variant' : `${variants} variants`}<span className="tool__chevron" aria-hidden="true" /></button>}
        {at.place === 'archive' && rating === 'archive' && <button type="button" className="full-menu__more tool__press t-meta" onClick={() => onRate(one, null)}>Bring it back</button>}
        {!asIs && <Judge className="full-menu__judge tool__glass" is={rating} isMain={one === mainOf(piece)} onRate={(is) => onRate(one, is)} />}
      </li>
    );
  };
  const partShown = node?.parts.find((one) => one.part === at.part) ?? node?.parts[0];
  const nodes = shownTree[at.place];
  return (
    <div className="full-menu tool__glass" id={id} role="group" aria-label="All designs" data-list={hasList || undefined} onKeyDown={onKeyDown}>
      <div className="full-menu__both" ref={list}>
        {hasList && (
          <nav className="full-menu__list no-bar" aria-label="Designs, and what was changed in them">
            {areListed ? shownTree.open.flatMap((one) => designLines('open', one)) : lineOf({ key: 'open', to: { place: 'open' }, name: PLACES.open, number: shownTree.open.length })}
            {['earlier', 'archive'].filter((place) => tree[place].length).flatMap((place) => {
              const versions = shownTree[place].flatMap(versionsOf);
              return [
                lineOf({ key: place, to: { place }, name: PLACES[place], number: versions.length, news: newsIn(versions) }),
                ...(at.place === place ? shownTree[place].filter(({ parts }) => parts.length).flatMap((one) => designLines(place, one, true)) : []),
              ];
            })}
          </nav>
        )}
        <div className="full-menu__scrolls" key={`${at.place} ${at.design} ${at.part}`}>
          {partShown ? (
            <section>
              <h2 className="full-menu__title t-meta">{nameOfPart(piece, partShown.part)} <span className="full-menu__kind tool__quiet">{kindOfPart(piece, partShown.part)}</span></h2>
              <ul className="full-menu__tiles">
                {tileOf(node.design, { picture: asItIs(piece, node.design, partShown.part), name: 'The page as it is', says: callOf(piece, node.design), asIs: partShown.part })}
                {partShown.variants.map((one) => tileOf(one, { from: madeFrom(piece, one) === node.design ? undefined : madeFrom(piece, one) }))}
              </ul>
            </section>
          ) : (
            <>
              {[...Map.groupBy(nodes.filter(({ isHere }) => isHere), ({ title }) => (at.place === 'earlier' || !areListed ? title : undefined))].map(([title, own]) => (
                <section key={title ?? 'all'}>
                  {title && <h2 className="full-menu__title t-meta tool__quiet">{title}</h2>}
                  <ul className="full-menu__tiles">{own.map(({ design, parts }) => tileOf(design, { variants: parts.flatMap(({ variants }) => variants).length }))}</ul>
                </section>
              ))}
              {/* Of a design that lies elsewhere, the variants that are here */}
              {nodes.filter(({ isHere }) => !isHere).flatMap(({ design, parts }) => parts.map((one) => (
                <section key={`${design} ${one.part}`}>
                  <h2 className="full-menu__title t-meta">{callOf(piece, design)} <span className="full-menu__kind tool__quiet">{nameOfPart(piece, one.part)}</span></h2>
                  <ul className="full-menu__tiles">{one.variants.map((variant) => tileOf(variant))}</ul>
                </section>
              )))}
            </>
          )}
          {!partShown && !nodes.length && <p className="full-menu__none t-meta tool__quiet">{seen === 'all' ? 'Nothing lies here.' : seen === 'good' ? 'None here is called good yet.' : 'All here are judged.'}</p>}
        </div>
      </div>
      <div className="full-menu__foot">
        <span className="full-menu__see" role="group" aria-label="See only">
          {Object.entries(SEEN).map(([key, [name]]) => <button key={key} type="button" className="full-menu__filter tool__press t-meta" aria-pressed={seen === key} onClick={() => see(key)}>{name}</button>)}
        </span>
        <p className="full-menu__keys t-meta tool__quiet">← → next, C compare, G good, N not, A archive, W write</p>
        {children}
      </div>
    </div>
  );
}
