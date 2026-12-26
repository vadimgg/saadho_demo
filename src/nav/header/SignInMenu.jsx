import { useRef } from 'react';
import { useNavContent } from '#nav/navContent.js';
import { SignInForm } from '#forms/SignInForm.jsx';
import { SignInIntro } from '#forms/SignInIntro.jsx';
import { DropCard } from './DropCard.jsx';
import { NavEnd } from './NavEnd.jsx';
import { NavWord } from './NavWord.jsx';
import './signin-menu.css';

/**
 * "Sign in", until someone signs in: it speaks like the section links, and opens a small
 * card with the quick sign-in (number → one-time code) on hover or tap (signin-menu.css).
 * On phones it sits just left of ☰ and opens the same card on a tap.
 *
 * The card stays while someone types in it, and through the "You're signed in." moment
 * (it folds away by itself once read; SignInForm reports its step).
 * menus: useNavMenus(); swap: useAccountSwap() (signing in folds the card first).
 * away: the phone menu is open, whose own foot holds the way in (NavEnd).
 */
export function SignInMenu({ menus, swap, onSignIn, away = false }) {
  const { signIn } = useNavContent();
  const done = useRef(false);
  const open = menus.openKey === 'signin';
  return (
    <NavEnd name="signin" menus={menus} swap={swap} away={away} form holdOpen={() => done.current}>
      <NavWord as="button" className="nav__signin" aria-controls="drop-signin" {...menus.triggerProps('signin')}>
        {signIn.label}
      </NavWord>
      <DropCard id="drop-signin" className="nav__drop--signin" inert={!open}>
        {/* The card's own name stays for assistive technology; the welcome is what is seen */}
        <p className="nav__drop-title visually-hidden">{signIn.label}</p>
        <div className="nav__drop-lede">
          <SignInIntro title={signIn.title} lede={signIn.lede} />
        </div>
        <SignInForm
          idPrefix="nav-si"
          onStepChange={(step) => (done.current = step === 'done')}
          onSignedIn={(contact) => swap.afterFold(() => onSignIn?.(contact))}
        />
      </DropCard>
    </NavEnd>
  );
}
