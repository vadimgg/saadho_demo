import { cx } from '#lib/cx.js';
import { Avatar, whoLabel } from '#components/Avatar.jsx';
import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { LinkGroups } from '#components/LinkGroups.jsx';
import { LinkName } from '#components/LinkName.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { SignInForm } from '#forms/SignInForm.jsx';
import { SignInIntro } from '#forms/SignInIntro.jsx';
import { SignOutButton } from '#components/SignOutButton.jsx';
import { useNavContent } from '#nav/navContent.js';
import { MenuLevel } from './MenuLevel.jsx';
import './menu.css';

/** Pages as centred lines in the light serif (.t-statement-l), rising in from --i = `from`;
 *  the page you're on (current, its address) in clay, as the menu marks your section. */
function MenuLinks({ items, from, current, onNavigate }) {
  return (
    <ul className="menu__links">
      {items.map((l, j) => (
        <li key={l.href + l.label} className="menu__rise" style={{ '--i': from + j }}>
          <a className="t-statement-l" href={l.href} aria-current={l.href === current ? 'page' : undefined} onClick={onNavigate}>
            <LinkName link={l} />
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * A section (or Donate): its name (tap to go back), its pages (in their groups, each with
 * its small title), a helpful link under them,
 * and its photo printed onto the paper along the bottom, opening in black and white as
 * colour blooms from the face (the header's panel, stacked). The same NavSection the
 * header's panel shows (navContent.js).
 * open: the menu itself is open (the photo is fetched once it first opens, and plays only
 *       while it is).
 * current: the address of the page you're on (its line is marked, if it is among these).
 * word / clay / headRef: see MenuLevel.
 */
export function SectionLevel({ section, current, shown, open, word, clay, headRef, onBack, onNavigate }) {
  const { photo } = section;
  return (
    <MenuLevel
      id={`menu-${section.key}`}
      title={section.label}
      shown={shown}
      word={word}
      clay={clay}
      headRef={headRef}
      onBack={onBack}
      media={photo && <BloomPhoto photo={photo} shown={open && shown} load={open} decorative className="menu__photo" />}
    >
      <LinkGroups groups={section.groups} from={1} labelClassName="menu__group-label menu__rise">
        {(items, from) => <MenuLinks items={items} from={from} current={current} onNavigate={onNavigate} />}
      </LinkGroups>
      {section.footer && (
        <MoreLink
          hint={section.footer.hint}
          label={section.footer.label}
          href={section.footer.href}
          onClick={onNavigate}
          className="menu__more menu__rise"
          style={{ '--i': section.items.length + 1 }}
        />
      )}
    </MenuLevel>
  );
}

/** Your Sadhana Space: who you are (as in the header's card), your pages, Sign out. */
export function AccountLevel({ user, shown, headRef, onBack, onNavigate, onSignOut }) {
  const { account } = useNavContent();
  return (
    <MenuLevel id="menu-account" title={account.label} shown={shown} plain headRef={headRef} onBack={onBack}>
      <div className="menu__who menu__rise" style={{ '--i': 1 }}>
        <Avatar user={user} size="lg" aria-hidden="true" />
        <p className={cx('menu__who-name', user.name?.trim() ? 't-statement-m' : 'menu__who-name--contact t-body')}>{whoLabel(user)}</p>
      </div>
      <MenuLinks items={account.items} from={2} onNavigate={onNavigate} />
      <SignOutButton className="menu__signout menu__rise" style={{ '--i': account.items.length + 2 }} onClick={onSignOut}>
        {account.signOut}
      </SignOutButton>
    </MenuLevel>
  );
}

/** The quick sign-in (number → one-time code), centred. */
export function SignInLevel({ shown, headRef, onBack, onSignedIn }) {
  const { signIn } = useNavContent();
  return (
    <MenuLevel id="menu-signin" title={signIn.label} shown={shown} plain headRef={headRef} onBack={onBack}>
      <div className="menu__form menu__rise" style={{ '--i': 1 }}>
        <SignInIntro title={signIn.title} lede={signIn.lede} />
      </div>
      <div className="menu__form menu__rise" style={{ '--i': 2 }}>
        <SignInForm idPrefix="menu-si" onSignedIn={onSignedIn} />
      </div>
    </MenuLevel>
  );
}
