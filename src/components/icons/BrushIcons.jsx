import { cx } from '#lib/cx.js';
import { BRUSH_ICONS } from './brushIcons.js';
import { Icon } from './Icon.jsx';
import { withIconDesign } from './iconDesign.jsx';
import { profileOf } from './stamp/signs.jsx';
import { GOLD, stroke } from './strokes.js';
import './brush-icons.css';

/** A drawing of the logo's brush whose parts the places that use it move themselves (brushIcons.js): the You figure bows and soaks up ink. Decorative. */
function BrushIcon({ name, className, ...rest }) {
  const { viewBox, inner } = BRUSH_ICONS[name];
  return <svg className={className} viewBox={viewBox} aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: inner }} {...rest} />;
}

/** On along a line, beside the words it follows; step: to the next of several. Small beside small words: className="icon-arrow--sm". */
export const ArrowIcon = ({ step, className }) => <Icon name={step ? 'step' : 'forward'} isLow className={cx('icon-arrow', className)} />;

/** Sign out: a door, with an arrow stepping out of it. */
export const SignOutIcon = ({ className }) => <Icon name="exit" className={cx('icon-signout', className)} />;

const print = (d) => stroke(d);
const edge = (d) => stroke(d, { fill: GOLD, name: 'texture', light: 0.85 });

export const StampYouIcon = profileOf({
  head: print('M14.2 3.4C17.8 3.3 20 6 19.9 9.2C19.8 12.6 17.4 14.8 13.9 14.7C10.4 14.6 8.1 12.2 8.2 8.9C8.3 5.8 10.6 3.5 14.2 3.4Z') + edge('M9.4 8.4Q10 5 13.4 4.4Q10.8 5.8 9.4 8.4Z'),
  body: print('M3.4 23.4C4 18.4 8.4 16.4 14 16.4C19.6 16.4 24 18.4 24.6 23.4Q24.7 25 23.2 25.1Q14 25.6 4.8 25.1Q3.3 25 3.4 23.4Z') + edge('M4.8 22.6Q6.2 18.8 12 17.8Q7.6 19.4 4.8 22.6Z'),
  face: 'M14 5.4C16.6 5.4 18 7.1 18 9.2C18 11.4 16.3 12.8 14 12.8C11.6 12.8 10.1 11.3 10.1 9.1C10.1 6.9 11.7 5.4 14 5.4Z',
  chest: 'M5.8 23.3C6.8 19.8 10 18.4 14 18.4C18 18.4 21.2 19.8 22.2 23.3Q14 23.8 5.8 23.3Z',
  ink: 'var(--pigment-gold)',
});

export const BrushYouIcon = ({ className }) => <BrushIcon name="you" className={cx('icon-you', className)} />;

/** You: head and shoulders, the same quiet figure for everyone (i-head, i-body). */
export const YouIcon = withIconDesign(StampYouIcon, 'profile');

/** The line under a text button: the logo's lower wave pressed flat (l-base, l-ink). */
export const InkLine = ({ className, ...rest }) => (
  <BrushIcon name="line" className={cx('ink-line', className)} preserveAspectRatio="none" {...rest} />
);
