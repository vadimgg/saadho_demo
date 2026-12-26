/* Prototype: the words of the archive's gallery (ArchivePage). Each kind of section is named
   for what it is for, with the name the study and the code know it by beside it. */
export const archive = {
  eyebrow: 'Archive',
  title: 'Designs set aside',
  intro:
    'Every design tried for a page and not chosen, kept to look back on, to bring back, or to borrow from for a new page.',
  guide:
    'Find the kind of section you are making. Its chapter says what that section is for, which designs the pages use now (open one to see it in place), and then every design set aside, each drawn with a real page’s words. As you scroll, the bar under the header names the kind of section in view; tap it to go to another.',
  map: 'Sections and looks',
  // {count}: how many designs of a kind are set aside
  count: '{count} set aside',
  inUse: 'In use',
  setAside: 'Set aside',
  // A live design no page wears yet, tried from the study
  inStudy: 'in the study',
  everyPage: 'every page',
  // {page}: the page whose words an exhibit is drawn with
  sample: 'with {page}’s words',
  // {n} of {count}: where an exhibit stands in its chapter
  position: '{n} of {count}',
  back: 'Back to {chapter}',
  top: 'All sections',
  broken: 'This design no longer draws',
  // The section navigator's Join, when it is turned on with one
  join: 'Join',

  // The index, by what a part of a page does, in the order a page runs
  groups: [
    { title: 'Words', chapters: ['prose', 'verse'] },
    { title: 'The practice', chapters: ['mantra', 'list', 'steps'] },
    { title: 'When and how to join', chapters: ['schedule', 'flow', 'process', 'contribution'] },
    { title: 'Before the page ends', chapters: ['faq', 'related', 'closing'] },
    { title: 'Across the site', chapters: ['looks', 'footer'] },
  ],

  // Each chapter: its name, what that part of a page is for
  chapters: {
    prose: {
      title: 'Passage',
      purpose: 'Words that open a page or carry its heart: an invitation, Gurudev’s words, why it matters.',
    },
    verse: { title: 'Verse', purpose: 'A poem or hymn, line by line, signed by its author.' },
    mantra: {
      title: 'Mantra',
      purpose: 'A mantra, syllable by syllable: its sounds, the elements they touch, and what it means.',
    },
    list: { title: 'List', purpose: 'A few things, each with a name: what a practice brings, what you may notice.' },
    steps: {
      title: 'Rhythm',
      purpose: 'A practice over its days: what happens on the first day, every day, on certain days, and at the end.',
    },
    schedule: {
      title: 'Schedule',
      purpose: 'The dates and times of the sessions, batch by batch, shown in the reader’s own time too.',
    },
    flow: { title: 'Order of the event', purpose: 'What happens during an event, moment by moment, in order.' },
    process: {
      title: 'How to join',
      purpose: 'A few steps taken in order towards an outcome: apply, be reviewed, be confirmed.',
    },
    contribution: { title: 'Contribution', purpose: 'What taking part costs, what that includes, and the call to act.' },
    faq: { title: 'Questions', purpose: 'The questions people ask, each with its answer.' },
    related: { title: 'Related page', purpose: 'Another page that goes with this one, such as a preparation it asks for.' },
    closing: { title: 'Closing call', purpose: 'The page’s last word: one invitation and its call, just before the footer.' },
    looks: {
      title: 'Looks',
      purpose: 'What dresses every page rather than one section. Choose one to wear it across this whole page.',
    },
    footer: { title: 'Footer', purpose: 'The foot of every page: the site’s links over a painted scene.' },
  },

  // The looks chapter's parts, which are also the Archive pill's rows
  looks: {
    theme: { title: 'Colour theme', purpose: 'The palette a page wears: its paper, its night, its gold. Each page names its own.' },
    tabbar: { title: 'Bottom bar', purpose: 'The row of tabs along the foot of the screen on phones and tablets.' },
    menuicon: { title: 'Menu icon', purpose: 'The drawing on the bar’s Menu tab, in the painted (brush) bars.' },
    sectionnav: {
      title: 'Section navigator',
      purpose: 'A bar under the header naming the part of a long page being read, with all the parts a tap away. Set aside for the program pages; here it is the way about this one.',
    },
    navmark: { title: 'Its marks', purpose: 'Brush rules either side of the navigator’s current name, or the name alone.' },
  },
  // Where a live look is worn: {pages}, the pages' names, or every page
  wornBy: 'worn by {pages}',
  // The section navigator's states and marks, each in a line
  navNotes: {
    on: 'Over this page’s chapters, as you see it here, naming the kind of section in view',
    join: 'The same, with a Join at its end for the program’s call',
    off: 'None, as on every program page now',
  },
  markNotes: { rules: 'Brush rules either side of the current name', none: 'The current name alone' },
  // The pill's row that goes to a chapter
  goTo: 'Go to',
  // The footer set aside, in a line
  footerNote: 'Satsang’s dark footer: the Himalaya at dusk rising out of the paper, its links on the night.',
};
