/* Mahashivratri 2027, The Great Night of Shiva, in the shape the CMS will send (ProgramContent,
   programContent.js). Copy from ref/Mahashivratri 2027.docx, verbatim apart from the typo
   "Panchaksahri"; each place keeps its own spelling of Mahashivratri / MahaShivRatri. */
import { PAINTINGS, PHOTOS } from '../../assets.js';
import { panchakshari } from './panchakshari.js';

// Prototype: the Form of Intent has no page yet
const cta = { label: 'Submit the Form of Intent', href: '#/programs/mahashivratri/intent' };
const EMAIL = 'programs@saadho.org';

/** @type {import('./programContent.js').ProgramContent} */
export const mahashivratri = {
  // The violet night after dusk (styles/theme.css, Page themes)
  theme: 'nightfall',
  // Its flames and rudraksha the client's, brushed in gold leaf: the flame in the leaf, the bead
  // in the clay (components/icons/markSets.js; still under study: ?study=1&marks=…)
  marks: 'leaf-gold',
  hero: {
    // The words centred low over the photo's dark foot, under Gurudev and the kalash, and no
    // call: the night's name and its facts open the page, and the Form of Intent waits for the
    // contribution and the closing
    design: 'centred',
    // The Maha-abhishekam: Gurudev beside the kalash pouring onto the Shivalinga
    photo: { ...PHOTOS.abhishekam },
    // The client's gold-leaf moon over waves, brushed on over the name
    mark: 'moon-over-waves-gold',
    title: 'MahaShivRatri',
    // The document's header and the poster set it under the title
    byline: 'With Gurudev Sri Anish',
    // Gurudev's line, as the subline under the byline
    lede: 'The Purpose of every incarnation is to awaken the Shivattva within.',
    ledeAccent: 'Shivattva',
  },
  cta,
  // No page draws a section navigator now; kept for the archived one (src/archive/nav/section)
  sectionNav: false,
  factsLabel: 'The night at a glance',
  // The document's three: date and hours, venue, seats (the contribution has its own section).
  // Prototype: draft copy, pending editorial approval
  facts: [
    { label: 'Date and hours', value: '6 – 7 March 2027', sub: 'Saturday 6 PM to Sunday 6 AM' },
    { label: 'Venue', value: 'Saadho Ashram', sub: 'Dharamshala' },
    { label: 'Seats', value: 'Limited seats', sub: 'By application' },
  ],
  sections: [
    {
      kind: 'prose',
      design: 'shrine',
      id: 'why-this-night',
      navLabel: 'Why this night',
      eyebrow: 'Why this night',
      title: 'The Great Night of Shiva',
      quote: {
        text: [
          'Earth and all her inhabitants are blessed that Shiva has given us one great night, we call it MahaShivRatri, when Shiva becomes easily accessible to all.',
          'Though, His Ashirwad is upon us all the time and that only makes us conscious.',
          'But on this sacred night, He allows us to feel His presence, to have His Darshan and to experience the Anand of Satya much more easily.',
        ].join('\n'),
        name: 'Gurudev',
        size: 'highlight',
        accent: ['His Ashirwad', 'MahaShivRatri', 'But on this sacred night, He allows us to feel His presence, to have His Darshan and to experience the Anand of Satya much more easily.'],
      },
      // The diya over his words, as on Panchakshari's
      emblem: 'isht',
      // After his words: the passage's body follows its voice (ProseLetter), on the voice's measure
      wide: true,
      body: [
        'At Saadho, we come together in the presence of Gurudev to immerse ourselves in the night-long invocation to receive the blessings of the Cosmic Shiva.',
      ],
      // The Shivalinga on this page's own violet night (ProseShrine)
      backdrop: { ...PAINTINGS.lingaGlowViolet },
    },
    {
      kind: 'flow',
      // The scenes, the dawn at their foot a sunrise the reader scrolls through
      design: 'scenes-photos',
      id: 'the-night',
      navLabel: 'The night',
      eyebrow: 'MahaShivRatri',
      title: 'The Sacred Flow of the Night',
      intro: 'One night. One Sangha. In the presence of Gurudev and the Grace of Shiva.',
      // Each moment keyed with the Programs lotus of the bottom bar, in the painted ember's place
      icon: 'sadhana',
      // Each moment's painting, which the scenes design sets by its words, and the night's end,
      // which it runs its foot out through: ref/paintings/README.md,
      // the night's scenes
      moments: [
        {
          name: 'Maha-Abhishekam',
          text: 'Participate in the sacred Maha-Abhishekam of Shiva, offering your prayers and devotion at His feet.',
          photos: [{ ...PHOTOS.flowAbhishekam }, { ...PHOTOS.glimpseAbhishekam }, { ...PHOTOS.glimpseGarlanded }],
        },
        {
          name: 'Yagya in the Shiva Temple',
          text: 'Release what is no longer needed within you and receive the strength & blessings to go deeper within.',
          photos: [{ ...PHOTOS.flowYajna }, { ...PHOTOS.glimpseOffering }],
        },
        {
          name: 'Satsang with Gurudev',
          text: 'Be in the presence of Gurudev, receive His guidance and deepen your Sadhana.',
          photos: [{ ...PHOTOS.flowSatsang }, { ...PHOTOS.glimpseBliss }],
        },
        {
          name: 'Kirtan & Celebration',
          text: 'Immerse yourself in sacred chants and collective devotion, awakening the heart.',
          photos: [{ ...PHOTOS.flowKirtan }, { ...PHOTOS.flowCelebration }],
        },
        {
          name: 'Dhyan - Meditation',
          text: 'As the night deepens, turn inward in meditation. Deepen your awareness and experience the stillness within.',
          photos: [{ ...PHOTOS.flowDhyan }, { ...PHOTOS.glimpseSwayambhu }],
        },
        {
          name: 'Maha-Prasadam',
          text: 'Share the Maha-Prasadam together as one Sangha, in gratitude and devotion.',
          photos: [{ ...PHOTOS.flowPrasadam }, { ...PHOTOS.glimpseSeekers }],
        },
        {
          name: 'Sacred Culmination at Sunrise',
          text: 'We conclude the night together in stillness, offering our gratitude and receiving the Grace of Shiva.',
          photos: [{ ...PHOTOS.flowAwakening }],
        },
      ],
      // The sunrise and the night's end in one painting, painted wide so it lies low on a
      // laptop, dissolving into the poem's paper
      backdrop: { ...PAINTINGS.nightFlowDaybreakWide },
    },
    {
      kind: 'verse',
      // Chanted line by line on the sand, the client's gold-leaf moon over waves painted on over
      // the title (still under study: ?study=1&verse=prayer, the prayer card on the dawn)
      design: 'chant-waves-gold',
      id: 'in-the-grace-of-shiva',
      title: 'In the Grace of Shiva',
      lines: [
        'In the moonless night of Mahashivratri;',
        'When the silence is deep & longing profound;',
        'When the seekers are praying all around;',
        'You shine through the darkness and make us spellbound;',
        'From the earth to the sky, only you are found;',
        'Every moment, my heart cries to hear your sound;',
        'O Shiva, in your love, make me forever bound!',
      ],
      name: 'Gurudev',
    },
    {
      kind: 'related',
      // The page as a sheet: its photograph beside its tag, name, words and the link as a button
      // (the pane, its photograph with the words on glass at its foot, is under study:
      // ?study=1&related=pane)
      design: 'sheet',
      id: 'inner-preparation',
      navLabel: 'Preparation',
      eyebrow: 'Inner Preparation',
      title: 'Prepare Yourself for Mahashivratri',
      lede: 'The Panchakshari Naad Sadhana, guided by Gurudev Sri Anish, is an essential part of preparing ourselves for the sacred night. It is mandatory for every sadhak participating in Mahashivratri at Saadho Ashram.',
      note: 'Mandatory',
      body: ['The MahaShivRatri contribution includes Panchakshari Naad Sadhana. No separate registration is required.'],
      // Prototype: the page this points to, taken from its content; the CMS would resolve the
      // reference to the program
      page: {
        title: panchakshari.hero.title,
        href: '#/programs/panchakshari',
        label: 'About the sadhana',
        text: panchakshari.facts[0].value,
        photo: { ...PHOTOS.innerPreparation },
      },
    },
    {
      kind: 'process',
      // The steps on one line of the brush over the misty Himalaya, which lies behind the whole
      // section (line-misty). The last step holds the contribution, its call under the steps
      // (the contribution is no section of its own)
      design: 'line-misty',
      id: 'registration',
      navLabel: 'How to apply',
      title: 'MahaShivRatri Registration',
      intro: 'Mahashivratri at Saadho is an intimate gathering with limited seats.',
      steps: [
        {
          // Prototype: draft labels, pending editorial approval
          label: 'Step 1',
          title: 'Submit Your Intent',
          text: 'Fill in the Form of Intent to express your wish to participate in Mahashivratri at Saadho Ashram.',
        },
        {
          label: 'Step 2',
          title: 'Application Review',
          text: 'Your application will reach the Ashram and be reviewed by the Saadho team.',
        },
        {
          label: 'Step 3',
          title: 'Confirmation',
          text: 'After your application is approved, Ashram team will guide you through the remaining process.',
        },
        {
          label: 'Step 4',
          title: 'Contribution & Participation',
          text: 'Registrations will close once all places are filled.',
          figure: { value: '₹13000/sadhak' },
        },
      ],
      cta,
      note: 'Participation is subject to approval by the Ashram.',
      // The misty Himalaya behind the steps
      backdrop: { ...PAINTINGS.mistyMountains },
    },
    {
      kind: 'gallery',
      // Under study (?study=1&gallery=…): strip, spread, candle, rows, and the centred row's
      // lamp, window, glow and niche; and the strip of film and the ring, set aside for the cards
      design: 'cards-paper',
      id: 'glimpses',
      navLabel: 'Glimpses',
      title: 'Glimpses from Mahashivratri',
      // Prototype: draft copy, pending editorial approval; the photos are placeholders from
      // past nights (assets.js), and the captions, labels and sentences drafts (the sentences
      // after the night's own words, in the flow above)
      intro: 'Moments from the night-long invocation at Saadho Ashram.',
      photos: [
        {
          ...PHOTOS.glimpseAbhishekam,
          label: 'Maha-abhishekam',
          caption: 'Maha-abhishekam with Gurudev',
          text: 'Prayers and devotion offered at the feet of Shiva, in the presence of Gurudev.',
        },
        {
          ...PHOTOS.glimpseOffering,
          label: 'The offering',
          caption: 'Offerings to Shiva in the night',
          text: 'Through the night the Shivalinga is bathed and adorned, an offering of the heart.',
        },
        {
          ...PHOTOS.glimpseGarlanded,
          label: 'The shrine',
          caption: 'The Shivalinga, garlanded for the night',
          text: 'Marigolds and rudraksha, and a lamp kept burning before Him.',
        },
        {
          ...PHOTOS.glimpseBliss,
          label: 'Kirtan',
          caption: 'Lost in the Kirtan',
          text: 'The sacred chants rise, and their vibrations awaken the heart.',
        },
        {
          ...PHOTOS.glimpseSwayambhu,
          label: 'The temple',
          caption: 'Swayambhu Shiva in the ashram temple',
          text: 'Lamps lit all around Him as the night deepens.',
        },
        {
          ...PHOTOS.glimpseSeekers,
          label: 'Satsang',
          caption: 'With the Sangha',
          text: 'One night, one Sangha, in the presence of Gurudev.',
        },
      ],
    },
    {
      kind: 'faq',
      design: 'ask-dark',
      id: 'faq',
      navLabel: 'FAQs',
      title: 'Frequently Asked Questions',
      items: [
        { q: 'Where will Mahashivratri with Gurudev take place?', a: 'At Saadho Ashram, Dharamshala, Himachal Pradesh.' },
        { q: 'What will the night include?', a: 'Maha-Abhishekam, Yagya in the Shiva Temple, Satsang with Gurudev, Kirtan, Dhyan, Maha-prasadam and the sacred culmination at sunrise.' },
        { q: 'Do I need to know how to chant or meditate?', a: 'No prior experience is required. The practices will be guided, and you can participate according to your capacity.' },
        { q: 'Can I come alone?', a: 'Yes. You are welcome to apply individually and be part of the Sangha.' },
        { q: 'Am I expected to stay the entire night?', a: 'We encourage everyone to be present from 6 PM until 6 AM to participate in the complete gathering.' },
        { q: 'Will food be served?', a: 'Prasadam will be shared during the gathering.' },
        { q: 'What should I bring?', a: 'Warm, comfortable clothing you can sit in through the night. March nights in Dharamshala can be cold, so dress in warm layers. Please bring your own water bottle.' },
        { q: 'Is there any preparation required?', a: 'Yes. The Panchakshari Naad Sadhana is mandatory for all MahaShivRatri participants. Its contribution is included in your MahaShivRatri contribution.' },
        { q: 'Are seats limited?', a: 'As this is an intimate gathering, places are limited and will be offered in the order applications are received. Registrations will close once all places are filled.' },
        {
          q: 'How do I apply to participate?',
          a: ['Begin by submitting the ', { text: 'Form of Intent', section: 'registration' }, ' on this page. Your application will be reviewed by the Ashram. If approved, the team will contact you to complete the participation process.'],
        },
        { q: 'Who can I contact for queries?', a: ['Write to ', { text: EMAIL, href: `mailto:${EMAIL}` }, ' and the Saadho team will assist you.'] },
      ],
    },
  ],
  closing: {
    design: 'linga',
    text: 'An Invitation to the Night-long Invocation',
    note: ['Come with an open heart.', 'Chant, meditate, pray, or sit in silence and immerse yourself in the collective Sadhana to receive the blessings of the Cosmic Shiva.'],
    cta,
    // A Shivalinga in watercolour over the page's last word, as on Panchakshari
    painting: { ...PAINTINGS.lingaHalo },
    mark: 'flame',
  },
};
