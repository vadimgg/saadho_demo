import { LinkGroups } from '#components/LinkGroups.jsx';
import { LinkName } from '#components/LinkName.jsx';
import { Logo } from '#components/Logo.jsx';
import { Button } from '#components/Button.jsx';
import { SocialIcon } from './SocialIcon.jsx';
import { useNavContent } from '#nav/navContent.js';
import { useMoreLinks } from './useMoreLinks.js';
import './footer-links.css';

/** A list of links, plain (a page's note after its name: LinkName). */
const LinkList = ({ items }) => (
  <ul>
    {items.map((l) => (
      <li key={l.href + l.label}>
        <a href={l.href}>
          <LinkName link={l} />
        </a>
      </li>
    ))}
  </ul>
);

/** The footer's words, shared by every footer (navData.js footer): the brand and its note, the
 *  sections, and the base row. Sections without pages share the first column, as plain links;
 *  each section with pages has a column of its own, headed by its name (its page) over its
 *  pages in their groups. The columns wrap to fit the width, however many there are.
 *  On a phone the columns fold behind one control, so the page ends short: the brand, its line
 *  and quote, and the base row stay.
 *  A footer draws its own ground and sets the colours (see footer-links.css) on itself. */
export function FooterLinks() {
  const { footer } = useNavContent();
  const plain = footer.sections.filter((s) => s.items.length === 0);
  const columns = footer.sections.filter((s) => s.items.length > 0);
  const { folded, open, toggle } = useMoreLinks();
  return (
    <>
      <div className="container footer-links__top">
        <div className="footer-links__brand">
          <Logo className="footer-links__logo" />
          {footer.note && <p>{footer.note}</p>}
          {footer.quote && <p className="footer-links__quote t-statement-s">{footer.quote}</p>}
          {footer.social.length > 0 && (
            <ul className="footer-links__social" aria-label="Follow Saadho">
              {footer.social.map((s) => (
                <li key={s.key}>
                  {s.href ? (
                    <a href={s.href} aria-label={s.label} {...(s.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
                      <SocialIcon name={s.key} />
                    </a>
                  ) : (
                    <span aria-label={s.label} role="img">
                      <SocialIcon name={s.key} />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          {folded && (
            <Button
              variant="text"
              size="sm"
              className="footer-links__more"
              aria-expanded={open}
              aria-controls="footer-links"
              onClick={toggle}
            >
              {open ? footer.fewerLinks : footer.moreLinks}
            </Button>
          )}
        </div>
        {open && (
        <nav id="footer-links" className="footer-links__cols arrive" aria-label="Footer">
          {plain.length > 0 && <LinkList items={plain} />}
          {columns.map((s) => (
            <div key={s.key}>
              <p className="footer-links__title t-label">
                <a href={s.href}>{s.label}</a>
              </p>
              <LinkGroups groups={footer.terms?.under === s.key ? [...s.groups, { label: footer.terms.label, items: footer.terms.links }] : s.groups} className="footer-links__groups" labelClassName="footer-links__group">
                {(items) => <LinkList items={items} />}
              </LinkGroups>
            </div>
          ))}
        </nav>
        )}
      </div>
      <div className="container footer-links__base t-meta">
        <span>
          © {new Date().getFullYear()} {footer.copyright}
        </span>
      </div>
    </>
  );
}
