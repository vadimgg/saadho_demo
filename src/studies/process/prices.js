import { PriceBeneath } from './PriceBeneath.jsx';
import { PriceNamed } from './PriceNamed.jsx';
import { PriceSpoken } from './PriceSpoken.jsx';

/*
  The ways a step's figure (<Figure>, the contribution's amount) may be set, tried in every process
  design over the site's own (sections/Process/ProcessFigure.jsx), at ?price=…:
    joined    the site's own: the amount, "/sadhak" small beside it
    beneath   the amount alone on its line, whom it is for on the next
    spoken    amount and unit one phrase of the serif
    named     an entry of its own under a stroke of the brush: what it is, then the amount
  Each takes { figure: { amount, per, label } } and needs only the amount.

  To pick one: its file and stylesheet become ProcessFigure's, the words it needs go into the
  content (<Figure value="…" label="…" />, process.js giving `per` in words), and the designs'
  `Figure` prop goes, with this file and the other two.
*/
const OWN = 'joined';
const DRAWN_BY = { beneath: PriceBeneath, spoken: PriceSpoken, named: PriceNamed };
export const PRICES = [OWN, ...Object.keys(DRAWN_BY)];

/** Whether a section has a figure to set. */
export const hasFigure = ({ steps }) => Boolean(steps?.some((s) => s.figure));

/** Drafts, not approved: what the figure is called where the content doesn't say, and the slash as
    it is spoken. */
const DRAFT_LABEL = 'Contribution';
const DRAFT_PER = 'per ';
const inWords = ({ amount, per, label = DRAFT_LABEL }) => ({ amount, per: per.replace(/^\/\s*/, DRAFT_PER), label });

/** A process's props with its figures set the way the study asks. */
export function priced(content, name) {
  if (name === OWN || !hasFigure(content)) return content;
  return { ...content, Figure: DRAWN_BY[name], steps: content.steps.map((s) => (s.figure ? { ...s, figure: inWords(s.figure) } : s)) };
}
