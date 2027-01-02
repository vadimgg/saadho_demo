import RidgeOwn, { theme } from '../ridge-own/RidgeOwn.jsx';
import { byScroll } from './byScroll.js';

export { theme };

const FLOW = { pace: byScroll, stay: '82svh' };

/** `ridge-own`, its painting one scene with the first screen; the scrolling paints it. */
export default function RidgeOwnScroll(props) {
  return <RidgeOwn {...props} flow={FLOW} />;
}
