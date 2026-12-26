import { PriceBeneath } from './PriceBeneath.jsx';
import { PriceJoined } from './PriceJoined.jsx';
import { PriceSpoken } from './PriceSpoken.jsx';

/*
  The ways a step's figure (<Figure>, the contribution's amount) may be set, tried in every process
  design, at ?price=…:
    named     the site's own (sections/Process/ProcessFigure.jsx): an entry under a stroke of the
              brush, what it is, then the amount
    joined    as it was before: the amount, whom it is for small beside it
    beneath   the amount alone on its line, whom it is for on the next
    spoken    amount and unit one phrase of the serif
  Each takes { figure: { amount, unit, label } } and needs only the amount.

  To pick another: its file and stylesheet become ProcessFigure's. To set these aside: they go to
  archive/, with this file and the designs' `Figure` prop.
*/
const OWN = 'named';
const DRAWN_BY = { joined: PriceJoined, beneath: PriceBeneath, spoken: PriceSpoken };
export const PRICES = [OWN, ...Object.keys(DRAWN_BY)];

/** Whether a section has a figure to set. */
export const hasFigure = ({ steps }) => Boolean(steps?.some((s) => s.figure));

/** A process's props with its figures set the way the study asks. */
export const priced = (content, name) => (name === OWN || !hasFigure(content) ? content : { ...content, Figure: DRAWN_BY[name] });
