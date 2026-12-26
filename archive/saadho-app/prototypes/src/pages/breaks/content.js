/* Prototype: the section breaks' copy (?specimen=breaks). The four breaks that are made of
   the brush strokes already in the set (components/icons/ornaments.js). */
export const breaks = {
  eyebrow: 'Prototype',
  title: 'Section breaks',
  intro:
    'Four ways to mark the turn between two sections, drawn with the strokes we already have. Each is shown between the page’s own grounds, wide as a laptop and narrow as a phone. Scroll one into view and the brush draws it; the button draws it again.',
  replay: 'Draw again',
  // name: the class suffix; made: the ornaments it is made of (ornaments.js)
  options: [
    { id: 'sweep', title: '1 · Single sweep', note: 'One long stroke, drawn from the left. The quietest break.', made: 'rule-l' },
    { id: 'dot', title: '2 · Divider with a dot', note: 'Two halves of a stroke round a dab. As between the rhythm’s verses on a phone.', made: 'rule-left, dot, rule-right' },
    { id: 'flame', title: '3 · Divider with a flame', note: 'The lamp between the strokes. Kept for one important turn, such as before the closing.', made: 'rule-left, flame, rule-right' },
    { id: 'drop', title: '4 · A drop', note: 'One dab, like a seal. Takes very little room.', made: 'drop' },
    // Drawn in code (WaveEdge.jsx), not by the artist: stand-ins to judge the idea by
    { id: 'wave-line', title: '5 · Wave with a brush line', note: 'The colour of the section below meets the one above in a loose wave, with one tapered brush stroke just above it. Drawn in code as a stand-in for real artwork.', made: 'the section’s own edge', edge: true },
    { id: 'wave-double', title: '6 · Two waves', note: 'A second, paler wave rides behind the first, like a wash of paint. Drawn in code as a stand-in for real artwork.', made: 'the section’s own edge', edge: true },
  ],
  // The grounds a break is seen on: the paper before and the section after
  grounds: [
    { id: 'paper-sand', from: 'paper', to: 'sand', label: 'Paper to sand' },
    { id: 'sand-night', from: 'sand', to: 'night', label: 'Sand to night' },
  ],
  fromLabel: 'Section above',
  toLabel: 'Section below',
};
