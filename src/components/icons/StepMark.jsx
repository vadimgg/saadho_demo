import { withIconDesign } from './iconDesign.jsx';
import { Ornament } from './Ornament.jsx';
import { stepsOf } from './stamp/signs.jsx';

/*
  The signs of what goes on step by step: one step, the one they lead to, and the line from one to the next. Ornaments of the brush, painted on,
  stretched and sized as those are (Ornament.jsx: drawn, stretch, className); a page's own marks may give it another flame.
*/

const STAMPED = stepsOf('stamp', {
  bead: '<path fill="var(--clay-600)" d="M4.1 .4C6.4 .3 7.8 2 7.7 4.1C7.6 6.3 6 7.7 3.8 7.6C1.6 7.5 .3 5.9 .4 3.8C.5 1.8 2 .5 4.1 .4Z"/><path fill="var(--pigment-gold)" d="M1.2 3.7Q1.5 1.8 3.6 1.2Q2 2.3 1.2 3.7Z"/>',
  flame: '<path fill="var(--clay-600)" d="M5.1 .5Q5.6 .1 5.9 .8C6.4 4 9.4 5.8 9.3 9.3C9.2 12.2 7.4 13.8 4.9 13.7C2.4 13.6 .7 11.9 .8 9.2C.9 5.8 4.6 4.6 5.1 .5Z"/><path fill="var(--pigment-gold)" d="M5.2 6.8C5.4 8.4 6.9 9 6.8 10.6C6.7 11.8 6 12.5 4.9 12.4C3.8 12.3 3.1 11.6 3.2 10.4C3.3 8.9 4.9 8.4 5.2 6.8Z"/>',
  thread: '<path d="M0 4Q60 3.4 120 3.9L119.7 6.1Q60 6.7 .4 6.1Z"/>',
});

export const { stepBead: StampStepBead, stepFlame: StampStepFlame, stepThread: StampStepThread } = STAMPED;

export const BrushStepBead = (props) => <Ornament {...props} name="dot" />;
export const BrushStepFlame = (props) => <Ornament {...props} name="flame" />;
export const BrushStepThread = (props) => <Ornament {...props} name="rule-l" />;

/** One of several: a step, or the row one is at. */
export const StepBead = withIconDesign(StampStepBead, 'stepBead');

/** Where they lead. */
export const StepFlame = withIconDesign(StampStepFlame, 'stepFlame');

/** From one to the next. */
export const StepThread = withIconDesign(StampStepThread, 'stepThread');
