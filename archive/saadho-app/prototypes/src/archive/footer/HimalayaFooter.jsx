import { useRef } from 'react';
import { useInView } from '../../lib/hooks.js';
import { cx } from '../../lib/cx.js';
import sceneUrl from './footer-scene.svg';
import { FooterLinks } from '../../components/footer/FooterLinks.jsx';
import './himalaya-footer.css';

/** The dark footer, for pages that end in the Himalaya (the Satsang page). Its top edge carries
 *  the end of the Himalaya descent, one still picture (the mountains, the ashram, the dark ridge
 *  running into the footer). The browser fetches it only as the footer nears; it comes up out of
 *  the paper as the footer arrives. The words are FooterLinks, in the dark's colours.
 *  Archive: Satsang's dark footer, set aside for the painted one (PaintedFooter); previewed in
 *  the archive's gallery. */
export function HimalayaFooter() {
  const sceneRef = useRef(null);
  const arrived = useInView(sceneRef, 0.05);
  return (
    <footer className="himalaya-footer t-body-s" data-nav="dark">
      {/* Decorative: the picture says nothing the footer's words don't */}
      <img
        ref={sceneRef}
        className={cx('himalaya-footer__scene', arrived && 'is-in')}
        src={sceneUrl}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
      />
      <FooterLinks />
    </footer>
  );
}
