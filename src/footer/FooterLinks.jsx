import { useState } from 'react';
import { LinkGroups } from '#components/LinkGroups.jsx';
import { LinkName } from '#components/LinkName.jsx';
import { Logo } from '#components/Logo.jsx';
import { Button } from '#components/Button.jsx';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { SocialIcon } from './SocialIcon.jsx';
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

/**
 * The footer's words: the brand, its quote and its marks, the sections, and the base row. Sections
 * without pages share the first column, as plain links; each with pages has a column of its own,
 * headed by its name (its page) over its pages in their groups. The columns wrap to fit the width,
 * however many there are.
 *
 * On a phone the columns fold behind one control, so the page ends short. The CSS folds them, only
 * where script can open them again, so the built HTML is right at once and every link is there to
 * read without it.
 *
 * footer: { quote, social, moreLinks, fewerLinks, copyright, plain, columns } (nav/readNav.js)
 * year:   the year the page was built, until the browser says which it is now
 */
export function FooterLinks({ footer, year }) {
  const [open, setOpen] = useState(false);
  const thisYear = useHydrated() ? new Date().getFullYear() : year;
  return (
    <>
      <div className="container footer-links__top">
        <div className="footer-links__brand">
          <Logo className="footer-links__logo" />
          <p className="footer-links__quote t-statement-s">{footer.quote}</p>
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
          <Button
            variant="text"
            size="sm"
            className="footer-links__more"
            aria-expanded={open}
            aria-controls="footer-links"
            onClick={() => setOpen(!open)}
          >
            {open ? footer.fewerLinks : footer.moreLinks}
          </Button>
        </div>
        <nav id="footer-links" className={cx('footer-links__cols', open && 'is-open arrive')} aria-label="Footer">
          <LinkList items={footer.plain} />
          {footer.columns.map((s) => (
            <div key={s.key}>
              <p className="footer-links__title t-label">
                <a href={s.href}>{s.label}</a>
              </p>
              <LinkGroups groups={s.groups} className="footer-links__groups" labelClassName="footer-links__group">
                {(items) => <LinkList items={items} />}
              </LinkGroups>
            </div>
          ))}
        </nav>
      </div>
      <div className="container footer-links__base t-meta">
        <span>
          © {thisYear} {footer.copyright}
        </span>
      </div>
    </>
  );
}
