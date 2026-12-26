import { useContext } from 'react';
import { MarkSetContext } from '#components/icons/markSets.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { LinkName } from '#components/LinkName.jsx';
import { TabTray } from '#nav/tabbar/TabTray.jsx';
import { MARK_SET_NAMES } from '../marks.js';
import { chosen, useChoices } from '../study.js';
import { useTrayMala } from './useTrayMala.js';
import './tray-mala.css';

/** A page strung on the thread: its bead, and its name beside it, the whole line the link.
 *  The page you're on is in clay, its bead too. */
function Bead({ page, at, current, open, onNavigate }) {
  const here = page.href === current;
  return (
    <li className="tray-mala__line" style={{ '--i': at }}>
      <a className="tray-mala__page t-statement-xs" href={page.href} aria-current={here ? 'page' : undefined} onClick={onNavigate}>
        <span className="tray-mala__seat">
          <Ornament name="dot" drawn={open} className="tray-mala__bead" />
        </span>
        <span className="tray-mala__name">
          <LinkName link={page} />
        </span>
      </a>
    </li>
  );
}

/**
 * The pages as the mala's beads, in their groups (as LinkGroups keeps them, a group's title
 * sharing the --i of its first page, each group its --g): a titled group opens with a larger
 * marker bead, its title beside it, as marker beads divide a mala's round.
 */
function Beads({ groups, current, open, onNavigate }) {
  let at = 0;
  return (
    <div className="tray-mala__beads">
      {groups.map((g, k) => {
        const from = at;
        at += g.items.length;
        return (
          <div key={g.label + g.items[0].href} className="tray-mala__group" style={{ '--g': k }}>
            {g.label && (
              <p className="tray-mala__line tray-mala__marker" style={{ '--i': from }}>
                <span className="tray-mala__seat">
                  <Ornament name="bead" drawn={open} className="tray-mala__bead" />
                </span>
                <span className="tray-mala__name t-label">{g.label}</span>
              </p>
            )}
            <ul>
              {g.items.map((page, j) => (
                <Bead key={page.href + page.label} page={page} at={from + j} current={current} open={open} onNavigate={onNavigate} />
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/**
 * mala: the bar's mark threads its beads. The pressed tab is the meru, the japa mala's guru
 * bead, where the string is tied and where you turn back rather than cross it: in the bar's middle (onCoin),
 * the coin itself; otherwise a small sindoor bead of the card's own, seated just above the tab's
 * drawing. A brush thread is painted up from it (the Ornament's rule laid down a run, its heavy
 * start at the meru), and each page is put down on it as a small bead with its name beside it,
 * each titled group as a larger marker bead (the Ornament's bead, "down a line as a mala"), the
 * section's name at the thread's top. Journey's scarf: the one mark of the bar grows into the
 * way on. No card: the beads and names lie on the page stilled into paper (the bar's veil), and
 * the other places settle into a low band (tabbar.css).
 *
 * The thread rises at the tab's centre; the names take the side with more room, and the card
 * stands on the meru, as tall as its beads need, scrolling under the header if there are many
 * (useTrayMala measures; tray-mala.css lays out and paints). Closing, the names and beads fade
 * fast, the thread with them. The props: nav/tabbar/trayDesign.js.
 */
export function TrayMala({ onCoin, ...props }) {
  const { ref, tabRef, section, open } = props;
  useTrayMala(ref, tabRef, section);
  // The bar is given its page's marks; a study may ask for others (?marks=)
  const marks = chosen(useChoices(), 'marks', MARK_SET_NAMES, useContext(MarkSetContext));
  const layers = (
    <>
      <span className="tray-mala__thread">
        <Ornament name="rule-l" stretch="down" drawn={open} className="tray-mala__string" />
      </span>
      {!onCoin && (
        <span className="tray-mala__meru">
          <Ornament name="bead" drawn={open} className="tray-mala__meru-bead" />
        </span>
      )}
    </>
  );
  return (
    <MarkSetContext.Provider value={marks}>
      <TabTray {...props} design="mala" layers={layers} list={(p) => <Beads {...p} open={open} />} />
    </MarkSetContext.Provider>
  );
}
