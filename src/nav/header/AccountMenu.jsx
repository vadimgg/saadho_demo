import { cx } from '#lib/cx.js';
import { Avatar, whoLabel } from '#components/Avatar.jsx';
import { ArrowList } from '#components/ArrowList.jsx';
import { SignOutButton } from '#components/SignOutButton.jsx';
import { useNavContent } from '#nav/navContent.js';
import { DropCard } from './DropCard.jsx';
import './pair-pill.css';
import './account-menu.css';

/**
 * You, once signed in: the same quiet brush figure for everyone (your photo waits inside
 * the card). It bows on hover, and ink soaks up into it while your card is open (Avatar,
 * pressable: the same as in the phone menu). The card: who you are, your Sadhana Space
 * pages, and Sign out (account-menu.css). On laptops the circle is a link to your space
 * whose card opens on hover or focus; on phones, beside ☰, a tap opens the card (its
 * first page is your space's home).
 *
 * menus: useNavMenus(); swap: useAccountSwap() (Sign out folds the card first).
 * away: the phone menu is open, whose own foot holds your space, so this steps away
 *   (fades, out of reach).
 */
export function AccountMenu({ user, menus, swap, onSignOut, away = false }) {
  const { account } = useNavContent();
  const who = whoLabel(user);
  const open = menus.openKey === 'account';
  return (
    <div
      ref={swap.itemRef}
      inert={away}
      {...menus.itemProps('account', {
        className: cx('nav__item--account', swap.arriving && 'is-arriving', swap.leaving && 'is-leaving', away && 'is-away'),
      })}
    >
      <Avatar
        as="a"
        pressable
        open={open}
        className="nav__pair-pill nav__avatar"
        href={account.href}
        aria-label={account.label}
        aria-controls="drop-account"
        {...menus.triggerProps('account', { link: true })}
      />
      <DropCard id="drop-account" className="nav__drop--account" inert={!open}>
        <div className="nav__drop-head">
          <Avatar user={user} size="md" className="nav__drop-face" aria-hidden="true" />
          <div>
            {/* Who you are signed in as: your name, or (none yet) what you signed in with */}
            <p className={cx('nav__drop-name', user.name?.trim() ? 't-statement-s' : 'nav__drop-name--contact t-body-s')} title={who}>
              {who}
            </p>
            <p className="nav__drop-title t-label">{account.label}</p>
          </div>
        </div>
        <ArrowList items={account.items} size="sm" className="nav__drop-links" onNavigate={menus.close} />
        <SignOutButton className="nav__drop-signout" onClick={() => swap.afterFold(() => onSignOut?.())}>
          {account.signOut}
        </SignOutButton>
      </DropCard>
    </div>
  );
}
