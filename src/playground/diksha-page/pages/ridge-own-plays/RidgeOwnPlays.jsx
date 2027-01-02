import RidgeOwn, { theme } from '../ridge-own/RidgeOwn.jsx';
import { byItself } from './byItself.js';

export { theme };

const FLOW = { pace: byItself, stay: '90svh' };

/** `ridge-own`, its painting one scene with the first screen; it plays by itself as one comes to it. */
export default function RidgeOwnPlays(props) {
  return <RidgeOwn {...props} flow={FLOW} />;
}
