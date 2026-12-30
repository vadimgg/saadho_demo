import * as brush from '#components/icons/brushDrawings.js';
import { BrandSign } from '#components/icons/BrandSign.jsx';
import { BrushYouIcon } from '#components/icons/BrushIcons.jsx';
import { BrushQuoteIcon } from '#components/icons/QuoteIcon.jsx';
import { DrawnDot } from '#components/icons/RowDot.jsx';
import { BrushStepBead, BrushStepFlame, BrushStepThread } from '#components/icons/StepMark.jsx';
import { ClaySun } from '#components/talks/ClaySun.jsx';

const drawings = {
  // On and back
  forward: brush.arrow,
  step: brush.steps,
  down: brush.chevron,
  exit: brush.door,

  // Finding
  search: brush.lens,
  narrow: brush.lines,
  close: brush.cross,

  // Watching
  play: brush.sail,
  again: brush.round,
  theater: brush.wideScreen,

  // A talk, kept and passed on
  save: brush.ribbon,
  share: brush.bowl,
  link: brush.chain,
  tick: brush.check,

  // On or off, wherever something is switched
  switch: brush.beadAcross,

  // An answer in a form: one of which several may be chosen; one of two
  choice: brush.tickInPrint,
  either: brush.beadInRing,

  // Beside words
  question: brush.dialogueSmall,
  invitation: brush.dialogue,
  time: brush.clock,
  picture: brush.picture,

  // The footer's
  youtube: brush.youtubePrint,
  instagram: brush.instagramPrint,
  facebook: brush.facebookPrint,
  linkedin: brush.linkedinPrint,
  email: brush.emailPrint,
};

export default {
  name: 'brush',
  title: 'Brush',
  about: 'The dry brush of the logo, with touches of clay and gold. Come near one and its strokes move.',
  drawings: {
    ...drawings,
    quotation: BrushQuoteIcon,
    profile: BrushYouIcon,
    shareSign: BrandSign,
    stepBead: BrushStepBead,
    stepFlame: BrushStepFlame,
    stepThread: BrushStepThread,
    rowDot: DrawnDot,
    playButton: ClaySun,
  },
};
