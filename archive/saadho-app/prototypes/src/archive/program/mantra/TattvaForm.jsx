import { cx } from '../../../lib/cx.js';
import './tattva-form.css';

/* The five forms of the tattvas, as the yantras draw the elements: earth a square, water a
   crescent (a bowl, its horns up), fire a triangle (rising), air a circle, space an egg. Each
   is one closed line in a 100 × 100 box, drawn from where a hand would start it. */
const FORMS = {
  square: 'M6 6H94V94H6Z',
  crescent: 'M4 34A47.63 47.63 0 1 0 96 34A46.05 46.05 0 0 1 4 34Z',
  triangle: 'M50 5L95 91H5Z',
  circle: 'M50 4A46 46 0 1 1 50 96A46 46 0 1 1 50 4Z',
  egg: 'M50 4A33 46 0 1 1 50 96A33 46 0 1 1 50 4Z',
};

/** Whether `name` is one of the forms (a syllable without one is drawn without it). */
export const isTattvaForm = (name) => Object.hasOwn(FORMS, name);

/**
 * One of the five elements' forms (a syllable's `form` in the content), drawn as a single
 * line with a wash of its colour inside. The colour is the element's own (tattva-form.css):
 * whatever carries `data-tattva` (the form, and the row or card a design puts it in) reads
 * it as --tattva, so the words beside it can wear it too.
 *
 * Prototype: geometric stand-ins, until the five are painted with the logo's brush in
 * ../saadho-animations and drawn as the emblems are.
 *
 * drawn: left out, it simply stands drawn; true / false lets the parent draw it on (the
 *        line runs once round from its start, then the wash comes up inside it).
 * ghost: before it is drawn, its line shows faintly, so a figure can be seen whole before
 *        it is built.
 * The parent sizes it (the drawing fills its box), may delay it with --delay, and sets the
 * line's and the wash's strength with --tattva-line and --tattva-wash. Decorative: the
 * words beside it say what it is.
 */
export function TattvaForm({ name, drawn, ghost = false, className }) {
  const d = FORMS[name];
  if (!d) return null;
  return (
    <svg
      className={cx('tattva', drawn !== undefined && 'tattva--paint', drawn && 'is-drawn', ghost && 'tattva--ghost', className)}
      data-tattva={name}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      {ghost && <path className="tattva__ghost" d={d} />}
      <path className="tattva__wash" d={d} />
      <path className="tattva__line" d={d} pathLength="1" />
    </svg>
  );
}
