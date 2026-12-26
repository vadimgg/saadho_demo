import { cx } from '#lib/cx.js';
import { DIYAS, FLAMES, LOTUSES } from './icons.js';
import './night-icons.css';

function lamp(src) {
  return function Diya({ className, drawn }) {
    return <img className={cx('night-diya', drawn && 'is-drawn', className)} src={src} alt="" />;
  };
}

const lamps = Object.fromEntries(Object.entries(DIYAS).map(([name, src]) => [name, lamp(src)]));
const coin = (src) => src && <img className="night-coin" src={src} alt="" />;

/** Leave the page's own drawing in each place until a study is chosen for it. */
export function nightIcons(kind, { diya, lotus, flame }) {
  if (kind === 'prose') return { Diya: lamps[diya.current] };
  if (kind === 'flow') return { momentIcon: coin(LOTUSES[lotus.current]), finalIcon: coin(FLAMES[flame.current]) };
}
