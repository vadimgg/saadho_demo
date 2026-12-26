import paintingUrl from '#assets/paintings/footer-painting.svg?url';
import { FooterLinks } from './FooterLinks.jsx';
import './painted-footer.css';

/** The main footer. The page runs out into the ashram's valley, one still painting, and the
 *  words (FooterLinks) sit on the bare paper at its foot. The browser fetches the painting only
 *  as the footer nears. It is light, so it carries no data-nav: the header and bottom bar keep
 *  their light glass over it. */
export function PaintedFooter() {
  return (
    <footer className="painted-footer t-body-s">
      {/* Decorative: the picture says nothing the footer's words don't */}
      <img
        className="painted-footer__scene"
        src={paintingUrl}
        width="3600"
        height="1049"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
      />
      <FooterLinks />
    </footer>
  );
}
