import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { Photo } from '../Photo.jsx';
import { TitleMark } from '../program/TitleMark.jsx';
import { cx } from '../../lib/cx.js';
import { withAccent } from '../../lib/withAccent.jsx';
import { prefersReducedMotion } from '../../lib/motion.js';
import './page-hero.css';

/**
 * A page's opening: one full screen, the photo edge to edge under a dark fade at the top (so
 * the header reads) and at the foot. The title comes into focus word by word, then the byline
 * and the lede, the calls one by one, and the facts along the bottom. The section is
 * `data-nav="dark"`, so the header and bottom bar turn light over it.
 *
 * content: { photo, title, byline?, mark?, lede?, ledeAccent? }. mark: a brush mark painted on over the title
 *          (an Ornament name for TitleMark: 'tripundra-bindu-gold', 'moon-over-waves-gold', …). photo is { src, alt, position, positionNarrow? };
 *          positionNarrow frames it for the stacked layout on phones and tablets; lift (0.07: 7%
 *          of the screen; liftNarrow for the stacked layout, else the same) slides the picture up that far at its own size, the dark of the
 *          hero showing at the foot. byline: a
 *          short line in the serif close under the title ('With Gurudev Sri Anish'); lede: a
 *          sentence or two under that. Without a lede the title is set as a name, on one line
 *          where there is room (hero__title--wide).
 * align:   where the words stand. 'start' (the default): on the left, beside the photo's
 *          subject, on a little ground of dark at that side. 'centre': down the middle, low
 *          over the photo's darkened foot, under its subject (hero--centred).
 * actions: the calls, in order (usually Buttons). Each arrives on its own.
 * facts:   what sits on the hairline along the bottom (usually a FactStrip with `arrive`).
 * scene / columnRef: for pages whose calls open panels from the hero (components/unfold):
 *          the open panel (data-unfold-scene) and the words' column it unfolds from. Every
 *          part carries data-unfold-fade, so the words dissolve while a panel is open.
 */
export function PageHero({ content: hero, align = 'start', actions = [], facts, scene, columnRef }) {
  const titleRef = useRef(null);
  const waiting = useSceneWait(hero.photo?.src, titleRef);
  // A new line in the title (\n) starts a line of its own, set a size down (the section title's)
  // under the first, which is the name; each word counts on in the one order they arrive
  let n = 0;
  const lines = hero.title.split('\n').map((line) => line.split(' ').map((w) => ({ w, i: n++ })));
  // A dash stays with the word before it, never starting a line
  const lede = hero.lede?.replaceAll('—', '⁠—');
  const ledeNarrow = hero.ledeNarrow?.replaceAll('—', '⁠—');
  return (
    <section
      className={cx('hero', align === 'centre' && 'hero--centred', waiting && 'is-waiting')}
      aria-labelledby="hero-title"
      data-unfold-scene={scene}
      data-nav="dark"
    >
      {/* The wrapper drifts with scroll (CSS); the photo inside does its slow settle on load */}
      <div className="hero__media" style={{ '--pos': hero.photo?.position, '--pos-narrow': hero.photo?.positionNarrow, '--lift-asked': hero.photo?.lift, '--lift-asked-narrow': hero.photo?.liftNarrow }}>
        {/* Photo sets its position inline, so it reads the one page-hero.css picked for this layout */}
        <Photo photo={hero.photo} className="hero__img" style={{ objectPosition: 'var(--pos-now)' }} eager />
      </div>
      {/* Over the photo, dark fades where the words and the header sit */}
      <div className="hero__shade" aria-hidden="true" />

      <div className="container hero__content">
        <div className="hero__copy" ref={columnRef}>
          {hero.mark && <TitleMark name={hero.mark} above />}
          {/* Each word fades on its own as it passes under the header, so a second line
              stays whole while it can still be read */}
          <h1 id="hero-title" ref={titleRef} className={cx('hero__title t-display', !lede && 'hero__title--wide')}>
            {lines.map((words, l) => {
              const line = words.map(({ w, i }, k) => (
                <Fragment key={i}>
                  {k > 0 && ' '}
                  <span className="hero__word">
                    <span className="hero__dissolve" data-unfold-fade>
                      <span className="hero__focus" style={{ '--i': i }}>
                        {w}
                      </span>
                    </span>
                  </span>
                </Fragment>
              ));
              return l === 0 ? line : (
                <span key={l} className="hero__title-sub">
                  {line}
                </span>
              );
            })}
          </h1>
          {hero.byline && (
            <p className="hero__byline t-statement-m">
              <span className="hero__dissolve" data-unfold-fade>
                <span className="hero__arrive">{hero.byline}</span>
              </span>
            </p>
          )}
          {lede && (
            <p className="hero__lede t-body-l">
              <span className="hero__dissolve" data-unfold-fade>
                {/* A phone may be given a shorter line; the other is not drawn (hero__lede--wide/narrow) */}
                <span className={cx('hero__arrive', ledeNarrow && 'hero__lede-wide')}>{withAccent(lede, hero.ledeAccent, 'hero__accent')}</span>
                {ledeNarrow && <span className="hero__arrive hero__lede-narrow">{ledeNarrow}</span>}
              </span>
            </p>
          )}
          {/* Arriving and dissolving are separate layers: each call arrives on its own
              (.hero__call), and dissolves while a panel is open (.hero__dissolve) */}
          {actions.length > 0 && (
            <div className="hero__ctas">
              {actions.map((action, i) => (
                <span key={i} className="hero__dissolve" data-unfold-fade>
                  <span className="hero__call" style={{ '--i': i }}>
                    {action}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        {facts && (
          <div className="hero__strip">
            <div data-unfold-fade>{facts}</div>
          </div>
        )}
      </div>
    </section>
  );
}

// The longest the opening holds its first frame (the bare photo) for its photo and the title's
// face, so a slow connection still sees the words in good time
const SCENE_WAIT_MS = 1000;

/**
 * Whether the opening is still holding its first frame. Its parts arrive in a set order
 * (page-hero.css); if the photo or the title's font came in late, the words would arrive on an
 * empty scene and the photo pop in after them. So it waits, briefly, until both can be
 * shown. Decided before the first paint, and only when there is motion to hold: without
 * script, or with reduced motion, nothing waits.
 */
function useSceneWait(src, titleRef) {
  const [waiting, setWaiting] = useState(false);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    let on = true;
    const go = () => on && setWaiting(false);
    const photo = src ? Object.assign(new Image(), { src }).decode().catch(() => {}) : null;
    const face = titleFace(titleRef.current);
    setWaiting(true);
    Promise.all([photo, face]).then(go);
    const cap = setTimeout(go, SCENE_WAIT_MS);
    return () => {
      on = false;
      clearTimeout(cap);
    };
  }, [src, titleRef]);
  return waiting;
}

// The title's own face, loaded: read from its style, so the typeface stays the CSS's choice
// (the computed `font` shorthand is often empty, so it is put together from its parts)
function titleFace(title) {
  if (!title || !document.fonts) return null;
  const s = getComputedStyle(title);
  const font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  return document.fonts.load(font, title.textContent).catch(() => {});
}
