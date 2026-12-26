import { Mark } from '#components/Logo.jsx';
import './signin-intro.css';

/**
 * What stands above the sign-in form, from the content: the brand's mark, a welcome in the
 * serif and a line under it in the clay. The header's card and the phone menu both open
 * with it, so the two ways in greet alike.
 */
export function SignInIntro({ title, lede }) {
  if (!title && !lede) return null;
  return (
    <div className="signin-intro">
      <Mark className="signin-intro__mark" />
      {title && <p className="signin-intro__title t-statement-m">{title}</p>}
      {lede && <p className="signin-intro__lede t-body">{lede}</p>}
    </div>
  );
}
