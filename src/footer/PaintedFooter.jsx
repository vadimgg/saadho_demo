import paintingUrl from '#assets/paintings/footer-painting.svg?url';
import { FooterLinks } from './FooterLinks.jsx';
import './painted-footer.css';

/** The site's footer. The page runs out into the ashram's valley, one still painting, and the
 *  words (FooterLinks) sit on the bare paper at its foot. The browser fetches the painting only
 *  as the footer nears. It is light, so it carries no data-nav: the header and bottom bar keep
 *  their light glass over it.
 *  footer: its words and links (nav/readNav.js); year: the year the page was built. */
export default function PaintedFooter({ footer, year }) {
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
      <FooterLinks footer={footer} year={year} />
    </footer>
  );
}
