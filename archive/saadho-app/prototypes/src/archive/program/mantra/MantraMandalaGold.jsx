import { MantraMandala } from '../../../components/program/mantra/MantraMandala.jsx';

/**
 * The mandala on a band of pale gold (the client's choice for the page): the same figure and
 * recitation as MantraMandala, on the gold of MantraRow's Om band, since the invitation just
 * above is already on clay. Same props as MantraPlain.
 */
export function MantraMandalaGold(props) {
  return <MantraMandala {...props} tone="gold" />;
}
