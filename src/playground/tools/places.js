/*
  The pages of the site and the parts they are made of, in the order one meets them: what the playground's list says, and
  the maps. It names no piece: a piece says which part it was made for (`part: ['talks/card']`), and a part without a piece isn't listed.

    { page: { name, address, says, isAt, parts: { part: {
        name     what one calls it
        about    what it is, in one line
        at       where it stands: a selector on the page, the first of it that is to be seen
        seen     when it is seen, where that isn't at first: 'at a press on “Share”';  scroll: how far down, px;  opens: what is pressed for
                 it, a selector;  address: another than the page's
        study    where its designs are among the studies': 'talks.card' (studies/designs.js)
        site     what stands there on the site, where that is none of its pieces: 'three rows that open'
    } } } }
*/
export const PAGES = {
  talks: {
    name: 'Talks',
    address: '/talks',
    isAt: /^\/talks(\/on\/.*)?$/,
    parts: {
      subjects: { name: 'Row of subjects', about: 'The subjects under the search, and how the chosen one lights.', at: '.bead-row__beads', study: 'talks.tags' },
      'all-subjects': { name: 'The “Every subject” menu', about: 'All the subjects at once, to choose one.', at: '.tags-beads__places', opens: '.search-rise__every button', seen: 'at a press on “Every subject”' },
      newest: { name: 'The first video, large', about: 'It stands over the list, and says more of itself than the others.', at: '[data-part="card"] .face--lead, [data-part="card"] article' },
      card: { name: 'A video in the list', about: 'One talk among the others: closed, and as it opens.', at: '[data-part="card"] .card-details:not(.face--lead)', study: 'talks.card' },
      'play-sign': { name: 'Play sign on a video', about: 'The round sign in the corner of a video’s picture.', at: '[data-part="card"] .film__sign' },
      headings: { name: 'Year and month over the videos', about: 'What the list says as it goes back in time.', at: '.time-head', study: 'talks.more' },
      'to-theater': { name: 'From the list to the theater', about: 'How one goes from a video in the list straight to the theater.', at: '[data-part="card"] article' },
      foot: { name: 'Loading more videos', about: 'What stands at the end of the list, and how older talks come.', at: '.foot-rests, .more-foot', study: 'talks.more' },
      pill: { name: 'Search at the top', about: 'What stays at the top once one has scrolled, and its search field.', at: '.pebble__edge', seen: 'after scrolling', scroll: 1500, study: 'talks.bar' },
      found: { name: 'A search result', about: 'One talk that a search found, and what in it matched.', at: '[data-part="found"] article', seen: 'while searching', address: '/talks?q=anger', study: 'talks.found' },
      change: { name: 'From the list to the results', about: 'How the videos give way to what was found.', at: '[data-part="found"]', seen: 'while searching', address: '/talks?q=anger' },
    },
  },
  talk: {
    name: 'A talk',
    address: '/talks/the-mask-has-become-your-identity',
    isAt: /^\/talks\/[^/]+$/,
    parts: {
      video: { name: 'Starting the video', about: 'The press on play, and the sound that begins with it.', at: '#film .film__play' },
      over: { name: 'After the video has ended', about: 'What comes over the video once it has been watched to its end.', at: '[data-part="end"]', seen: 'at the video’s end', study: 'talk.end' },
      'play-sign': { name: 'Play sign on a video', about: 'The round sign in the corner of a video’s picture.', at: '[data-part="end"] .film__sign' },
      about: { name: 'Under the video: title and words', about: 'What stands there before it plays, and while he speaks.', at: '[data-part="about"]', study: 'talk.about' },
      share: { name: 'Share', about: 'The menu that opens at “Share”.', at: '.share-panel.is-open', opens: '.talk-tool + .talk-tool', seen: 'at a press on “Share”' },
      reading: { name: 'The theater', about: 'The video and its subtitles, over the valley.', at: '.reading.is-open', opens: '[data-part="read"] button', seen: 'at a press on “Read what is said”', study: 'talk.read' },
      'play-ring': { name: 'Play button in the theater', about: 'Plays and pauses while one reads. Its bead goes round once in a talk.', at: '.reading .play-ring', opens: '[data-part="read"] button', seen: 'while reading' },
      after: { name: 'Other talks, at the page’s end', about: 'What leads on from this one.', at: '[data-part="next"]', study: 'talk.next', site: 'three rows that open' },
      signs: { name: 'YouTube, WhatsApp and other icons', about: 'In the footer, and in the share menu.', at: '.footer-links__social' },
    },
  },
  articles: {
    name: 'Articles',
    address: '/articles',
    isAt: /^\/articles/,
    parts: {
      cards: { name: 'The articles', about: 'How the articles stand on their page, and how each comes as one scrolls.', at: '.articles-grid__others', study: 'articles' },
      card: { name: 'An article in the list', about: 'One article among the others: its photo, its title and a few words.', at: '.articles-grid__others article', study: 'articles' },
      page: { name: 'The page of an article', about: 'Where one reads: the title, the photo, the text with its quotations, and how it ends.', at: '.article-page', address: '/articles/profound-life-lessons-i-learnt-from-the-ocean' },
      end: { name: 'How an article ends', about: 'The blessing and the name under the text, with Save and Share.', at: '[data-part="end"]', address: '/articles/profound-life-lessons-i-learnt-from-the-ocean' },
    },
  },
  seva: {
    name: 'Seva',
    address: '/seva',
    isAt: /^\/(seva|playground\/seva-page)/,
    parts: {
      why: { name: '“Why seva”, under the photographs', about: 'Why one serves: a photograph, a paragraph, and the river that opens the ocean of your heart.', at: '.among-hero-why' },
      page: { name: 'The whole page', about: 'Volunteering: why seva, how it transforms, and the open roles with their form.', at: '#main' },
      sadhana: { name: '“Before you begin”', about: 'Seva is sadhana, not a task: what to know before one serves, and its photograph.', at: '#sadhana' },
    },
  },
  donate: {
    name: 'Donate',
    // Until the page is on the site its map shows the piece, alone (a map has no frame in it then). It becomes '/donate' once it is there,
    // and `says` goes
    address: '/playground/donate-page?version=plain&tools=0',
    says: 'Not on the site yet: seen here, in its piece',
    isAt: /^\/(donate|playground\/donate-page)/,
    parts: {
      page: { name: 'The whole page', about: 'Giving: what Dāna is, where an offering flows, Winter Seva while it runs, and the form that gives.', at: '#main' },
    },
  },
  diksha: {
    name: 'Diksha',
    // Until the page is on the site its map shows the piece, alone (a map has no frame in it then). It becomes '/diksha' once it is there,
    // and `says` goes
    address: '/playground/diksha-page?version=temple&tools=0',
    says: 'Not on the site yet: seen here, in its piece',
    isAt: /^\/(diksha|playground\/diksha-page)/,
    parts: {
      page: { name: 'The whole page', about: 'Initiation by Gurudev: what Diksha is, the path of preparation, the request and the window that asks first, and the questions.', at: '#main' },
    },
  },
  satsang: {
    name: 'Satsang',
    address: '/satsang',
    isAt: /^\/satsang/,
    parts: {
      form: { name: 'Form that opens', about: 'The sheet that unfolds from a button and folds back into it.', at: '.hp__card', opens: '#main .btn', seen: 'at a press on a button' },
    },
  },
  program: {
    name: 'Programs',
    address: '/programs/mahashivratri',
    isAt: /^\/programs\//,
    parts: {
      form: { name: 'Form of Intent', about: 'The application to a program, in three parts.', at: '.hp__card', opens: '#registration .btn', seen: 'at a press on “Submit the Form of Intent”' },
      price: { name: 'Price', about: 'The amount at the last step of joining.', at: '.process-figure' },
    },
  },
  every: {
    name: 'Every page',
    says: 'Header, footer, buttons and icons, seen here on the Satsang page',
    address: '/satsang',
    parts: {
      logo: { name: 'Header logo', about: 'How the Saadho lettering changes color as you scroll.', address: '/talks', at: '.nav__logo' },
      button: { name: 'Button', about: 'Something to do.', at: '#main .btn--primary' },
      'word-button': { name: 'Small buttons made of words', about: '“Read on”, “Find in this talk”.', address: '/talks/the-mask-has-become-your-identity', at: '.reading .word-button', opens: '[data-part="read"] button', seen: 'while reading' },
      bar: { name: 'Bottom bar on a phone', about: 'Home, Satsang, Programs, Teachings, Menu. On narrow windows.', at: '.tabbar' },
      signs: { name: 'YouTube, WhatsApp and other icons', about: 'In the footer, and in the share menu.', at: '.footer-links__social' },
      icons: { name: 'Icons and drawings', about: 'Every one, with its name.', address: '/programs/mahashivratri', at: '.title-mark__sign' },
      'brush-line': { name: 'Brush line under a word', about: 'Drawn as the pointer comes near.', address: '/talks', at: '.place-doors__said', opens: '.search-rise__every button', seen: 'at a press on “Every subject”' },
      'soft-scroll': { name: 'Small box of text that scrolls', about: 'Words fade where there is more.', address: '/talks', at: '.soft-scroll.is-long', opens: '.face-first__door', seen: 'at a press on “Read on”' },
    },
  },
};

/** What is said to a page of the site about a part one comes to see there (studies/showPart.js). */
export const wordOf = ({ at, name, scroll, opens }) => ({ at, name, scroll, opens });

export const FIRST_PAGE = Object.keys(PAGES)[0];

/** The page of the playground for an address of the site, or of its study: '/study/talks/…' is one talk. */
export function pageOf(pathname) {
  const path = pathname.replace(/[?#].*/, '').replace(/^\/study(?=\/)/, '').replace(/\/$/, '');
  return Object.keys(PAGES).find((key) => PAGES[key].isAt?.test(path)) ?? 'every';
}

/** Where the playground is opened from an address of the site. */
export const playgroundOf = (pathname) => `/playground?page=${pageOf(pathname)}`;
