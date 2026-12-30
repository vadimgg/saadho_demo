import { useEffect, useLayoutEffect, useRef } from 'react';
import { BrandSign } from '#components/icons/BrandSign.jsx';
import { Icon } from '#components/icons/Icon.jsx';
import { withIconDesign } from '#components/icons/iconDesign.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useCopied } from '#lib/useCopied.js';
import { useTalksContext } from './TalksContext.js';
import { linkTo, wordsFor } from './useShare.js';
import './share-row.css';

/* Plain links to where each network takes what is shared: nothing of theirs is on the page */
// Spaces are written out: some of these apps read a + as a +
const asked = (words) => Object.entries(words).map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join('&');
const PLACES = {
  whatsapp: (url, text) => `https://wa.me/?${asked({ text: `${text}\n${url}` })}`,
  telegram: (url, text) => `https://t.me/share/url?${asked({ url, text })}`,
  x: (url, text) => `https://x.com/intent/tweet?${asked({ url, text })}`,
  facebook: (url) => `https://www.facebook.com/sharer/sharer.php?${asked({ u: url })}`,
  email: (url, text, title) => `mailto:?${asked({ subject: title, body: `${text}\n${url}` })}`,
};

/** A place to share to: a brand's mark on its round ground. */
const ShareSign = withIconDesign(BrandSign, 'shareSign');

/** A phone's own share sheet, where there is one: a computer's is a menu few know. */
const hasOwnSheet = () => Boolean(navigator.share) && window.matchMedia('(pointer: coarse)').matches;

/** How near the window's edges the row comes, and how far from its button. */
const EDGE = 8;
const AWAY = 6;

/**
 * Where to share a talk, or a line of it: a row of the networks' signs, each on its round ground, coming one after
 * another under the button that was pressed (over it where there is no room under). Esc, a press elsewhere, or the button
 * again puts it away. On a phone a last sign, More apps, opens the phone's own sheet.
 * button, line: { at, text }, as useShare gives them;  onEnd: it is closed
 */
export default function ShareRow({ talk, button, line, onEnd }) {
  const { words } = useTalksContext();
  const row = useRef(null);
  const [copying, copy] = useCopied();
  const url = linkTo(talk, line?.at);
  const text = wordsFor(talk, line);

  useLayoutEffect(() => {
    const el = row.current;
    // Over whatever a design of the page lifts
    el.showPopover?.();
    const place = () => {
      const by = button.getBoundingClientRect();
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      const screen = document.documentElement.clientWidth;
      const under = by.bottom + AWAY;
      el.style.left = `${Math.max(EDGE, Math.min(screen - w - EDGE, by.right - w))}px`;
      el.style.top = `${under + h > window.innerHeight - EDGE ? by.top - AWAY - h : under}px`;
    };
    place();
    const byKeys = button.matches(':focus-visible');
    button.setAttribute('aria-expanded', 'true');
    (byKeys ? el.querySelector('a') : el).focus({ preventScroll: true });
    window.addEventListener('resize', place);
    document.addEventListener('scroll', place, { capture: true, passive: true });
    return () => {
      window.removeEventListener('resize', place);
      document.removeEventListener('scroll', place, { capture: true });
      button.setAttribute('aria-expanded', 'false');
    };
  }, [button]);

  useEffect(() => {
    const away = (e) => {
      if (row.current.contains(e.target)) return;
      // Pressed again, the button only closes: its own press must not open it anew
      if (e.type === 'pointerdown' && button.contains(e.target)) {
        button.addEventListener('click', (click) => click.stopImmediatePropagation(), { capture: true, once: true });
      }
      onEnd();
    };
    const key = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      button.focus({ preventScroll: true });
      onEnd();
    };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('focusin', away);
    window.addEventListener('keydown', key, true);
    return () => {
      document.removeEventListener('pointerdown', away, true);
      document.removeEventListener('focusin', away);
      window.removeEventListener('keydown', key, true);
    };
  }, [button, onEnd]);

  return (
    <div className="share-row" ref={row} popover="manual" role="group" tabIndex={-1} aria-label={line ? words.sharing.line : words.sharing.whole}>
      <ul className="share-row__signs">
        {Object.entries(PLACES).map(([name, to], i) => (
          <li key={name} style={{ '--i': i }}>
            <a className="share-row__sign" href={to(url, text, talk.title)} target="_blank" rel="noopener" aria-label={words.sharing[name]} title={words.sharing[name]} data-greets="">
              <ShareSign name={name} ground="disc" />
            </a>
          </li>
        ))}
        <li style={{ '--i': Object.keys(PLACES).length }}>
          <button type="button" className="share-row__sign" aria-label={words.sharing.copy} title={words.sharing.copy} data-greets="" onClick={() => copy(line ? `${text}\n${url}` : url)}>
            {copying === 'copied' ? <span className="share-row__done"><PenIcon name="tick" /></span> : <ShareSign name="link" ground="disc" />}
          </button>
        </li>
        {hasOwnSheet() && (
          <li style={{ '--i': Object.keys(PLACES).length + 1 }}>
            <button
              type="button"
              className="share-row__sign"
              aria-label={words.sharing.more}
              title={words.sharing.more}
              onClick={() => {
                // Closed without sharing, it says so as an error
                navigator.share({ title: talk.title, text, url }).catch(() => {});
                onEnd();
              }}
            >
              <span className="share-row__done">
                <Icon name="forward" isLow />
              </span>
            </button>
          </li>
        )}
      </ul>
      {copying === 'failed' && (
        <label className="share-row__failed t-meta">
          {words.sharing.notCopied}
          <input className="t-body-s" readOnly value={url} ref={(input) => input?.select()} />
        </label>
      )}
      <span className="visually-hidden" role="status">{copying === 'copied' && words.sharing.copied}</span>
    </div>
  );
}
