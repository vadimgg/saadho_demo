/* The Panchakshari Naad Sadhana, in the shape the CMS will send (ProgramContent).
   Copy from ref/PNS_1.1 Updated.docx. */
import { GOLD_ICONS, PAINTINGS, PHOTOS } from '../../assets.js';

/* The content's typedefs (ProgramContent and the sections') are in programContent.js. */

// Prototype: the registration flow comes later; this address has no page yet
const cta = { label: 'Join the 21 Day Sankalp', href: '#/programs/panchakshari/register' };
// Where the reader's own time is worked out: each batch's first session on a world clock
const LOCAL_TIME = 'https://www.timeanddate.com/worldclock/fixedtime.html?p1=176&ah=1&am=30';
const LOCAL_TIME_HREF_HINDI = `${LOCAL_TIME}&msg=Panchakshari+Naad+Sadhana+Hindi+Batch&iso=20270213T0630`;
const LOCAL_TIME_HREF_ENGLISH = `${LOCAL_TIME}&msg=Panchakshari+Naad+Sadhana+English+Batch&iso=20270213T1830`;
// The two Sundays of the sadhana with the Sangha, for both batches
const SUNDAYS = ['2027-02-21', '2027-02-28'];
const EMAIL = 'programs@saadho.org';

/** @type {import('./programContent.js').ProgramContent} */
export const panchakshari = {
  hero: {
    // The face and folded hands on the right, clear of the words on the left and at the foot
    photo: { ...PHOTOS.receiving, position: '50% 30%', positionNarrow: '56% 100%' },
    title: 'Panchakshari Naad Sadhana',
    byline: 'With Gurudev Sri Anish',
    lede: 'Twenty-one days with the sacred sound of Om Namah Shivaya, to invoke the Shiva within and prepare yourself to receive his grace on the Great Night.',
    // A phone's shorter line, so the words stand lower on the photo, clear of the face
    ledeNarrow: 'Twenty-one days with the sacred sound of Om Namah Shivaya, to invoke the Shiva within..',
  },
  cta,
  // No page draws a section navigator now; the content keeps `sectionNav` and each section's
  // `navLabel` for the archived one (src/archive/nav/section)
  sectionNav: false,
  factsLabel: 'The sadhana at a glance',
  // Prototype: draft copy, pending editorial approval. Short values, so each holds one line in
  // the phone's two columns
  facts: [
    { label: 'Dates', value: '13 Feb – 5 Mar 2027', sub: '21 days' },
    { label: 'Daily practice', value: '30 mins everyday', sub: 'Guided Sadhana' },
    { label: 'The Sankalpa', value: 'Online · Worldwide', sub: 'In English & Hindi' },
    { label: 'Registration', value: 'Until 10 February', sub: 'Registration open' },
  ],
  sections: [
    {
      kind: 'prose',
      design: 'shrine',
      id: 'invitation',
      // Prototype: pending editorial approval. The section navigator's short name, here and
      // in each section below
      navLabel: 'The invitation',
      eyebrow: 'Why this Sadhana',
      title: 'The Grace pours on the Great Night.',
      titleEm: 'How much we receive depends on how prepared we are.',
      // A long line: the title a step smaller on a laptop
      titleSize: 'small',
      body: [
        'This twenty-one-day Sankalpa with the sacred sound of Shiva works on the five elements within you, so that on the Great Night you can receive his grace fully.',
        'It is open to every seeker, whether at the Ashram or at home.',
      ],
      quote: {
        text: 'The Purpose of every incarnation is to awaken the Shivattva within.',
        name: 'Gurudev',
        accent: 'Shivattva',
      },
      // Prototype: a stand-in until this sadhana's own emblem is drawn (the diya, an invitation
      // kept lit)
      emblem: 'isht',
      // Prototype: a Shivalinga glowing in the dark, the painting the shrine is set over
      backdrop: { ...PAINTINGS.lingaGlow },
    },
    {
      kind: 'mantra',
      design: 'mandala',
      id: 'mantra',
      navLabel: 'The mantra',
      eyebrow: 'The Panchakshari Mantra',
      // The mantra in Devanagari, large, over its name in English
      title: 'ॐ नमः शिवाय',
      titleEm: 'Om Namah Shivaya',
      intro: 'Panchakshari means "of five syllables". Na · Ma · Shi · Va · Ya are the five elements of which you are made. Om, the Pranava, is the primordial sound that contains all others.',
      // No emblems yet: the brush emblems for the elements are drawn later.
      // Prototype: pending editorial approval. Each syllable's Devanagari, and Om's
      syllables: [
        { sound: 'Na', element: 'Earth', elementScript: 'पृथ्वी', meaning: 'What is solid in you: the body, its weight and its steadiness.', script: 'न', form: 'square' },
        { sound: 'Ma', element: 'Water', elementScript: 'जल', meaning: 'What flows in you: feelings, emotions and the softness that allows life to flow.', script: 'म', form: 'crescent' },
        { sound: 'Shi', element: 'Fire', elementScript: 'अग्नि', meaning: 'What transforms in you: willpower, digestion and the inner flame of Tapas.', script: 'शि', form: 'triangle' },
        { sound: 'Va', element: 'Air', elementScript: 'वायु', meaning: 'What moves in you: the breath, Prana and the current of life.', script: 'वा', form: 'circle' },
        { sound: 'Ya', element: 'Ether', elementScript: 'आकाश', meaning: 'What holds everything within you: the vast inner space, the silent field of awareness.', script: 'य', form: 'egg' },
      ],
      om: {
        sound: 'Aum',
        script: 'ॐ',
      },
      body: [
        'This is not merely a mantra to be repeated. It is an invitation to Shiva, a Naad to be received, entered into, and allowed to work within.',
        'Together, the five syllables become an invocation of Shiva Tattva, the presence of Shiva within you.',
      ],
      // A phrase in the words to set in the section's accent
      bodyAccent: 'Shiva Tattva',
    },
    {
      kind: 'list',
      design: 'gold-lit',
      id: 'what-opens',
      navLabel: 'What you receive',
      eyebrow: 'What You Receive',
      title: 'Gifts of',
      titleEm: 'this sadhana',
      // Prototype: pending editorial approval. The section's emblem (the lotus, opening) and each
      // gift's emblem; each painting is the client's icon nearest to it, which the carousel's
      // study draws in the emblem's place (?list=painted), and each gold the same icon brushed in
      // gold, which the carousel on the teal ground draws (?list=gold)
      emblem: 'sadhana',
      items: [
        {
          text: 'Purifies the five elements within, & prepares us to receive Shiva’s Grace.',
          name: 'Purification of Five Elements',
          lead: 'Purification of',
          emblem: 'sangha',
          gold: GOLD_ICONS.harmony,
        },
        {
          text: 'Calms the nervous system and brings stability to the mind.',
          name: 'Deepening of Inner Peace',
          lead: 'Deepening of',
          emblem: 'dhyan',
          gold: GOLD_ICONS.innerPeace,
        },
        {
          text: 'Deepens your connection with Shiva and allows devotion to blossom.',
          name: 'Awakening of Devotion',
          lead: 'Awakening of',
          emblem: 'bhakti',
          gold: GOLD_ICONS.devotion,
        },
        {
          text: 'Reduces tamas and rajas while nurturing sattva within.',
          name: 'Dissolution of Karmic Layers',
          lead: 'Dissolution of',
          emblem: 'karma',
          gold: GOLD_ICONS.releaseKarma,
        },
        {
          text: 'Settles mental chatter and brings greater clarity and intuition.',
          name: 'Expansion of Consciousness',
          lead: 'Expansion of',
          emblem: 'isht',
          gold: GOLD_ICONS.focus,
        },
        {
          text: 'Naturally reduces anger, fear, anxiety and inner restlessness.',
          name: 'Healing of Emotional Layers',
          lead: 'Healing of',
          emblem: 'gyan',
          gold: GOLD_ICONS.restfulSleep,
        },
      ],
      outro: [
        { text: 'Its deepest gifts lie beyond words, unfolding within you as Shiva’s grace.', strong: true },
      ],
      cta,
    },
    {
      kind: 'process',
      design: 'line-centred',
      id: 'rhythm',
      navLabel: 'How it works',
      eyebrow: 'The 21-Day Sankalpa',
      title: 'Panchakshari Naad',
      titleEm: 'Sadhana',
      // Prototype: pending editorial approval. Each step is named by its label, not by dates, and
      // MahaShivRatri follows as its own night band
      steps: [
        {
          label: 'Day 1',
          title: 'Initiation',
          text: 'In the presence of Gurudev, you are initiated and take the Sankalpa.',
        },
        {
          label: 'Every day',
          title: 'The daily sadhana',
          text: 'A short daily practice in your own home, without a single break.',
        },
        {
          label: 'Two Sundays',
          title: 'Collective sadhana',
          text: 'The Sangha sits together and receives Gurudev’s guidance.',
        },
        {
          label: 'Day 21',
          title: 'Culmination',
          text: 'The Sankalpa culminates in the presence of Gurudev, on the eve of Mahashivratri.',
        },
      ],
    },
    {
      kind: 'steps',
      design: 'vibhuti',
      id: 'night',
      navLabel: 'The Great Night',
      title: 'MahaShivRatri\nthe Night of Grace',
      // The night the 21 days lead to, alone on its band; the tripundra in the night's mist stands where the flame would
      steps: [
        {
          label: 'MahaShivRatri',
          title: 'MahaShivRatri\nthe Night of Grace',
          text: 'The night after the culmination is Mahashivratri. Wherever you are, you enter the Great Night prepared to receive the grace of Shiva.',
          backdrop: { ...PAINTINGS.tripundraMist },
        },
      ],
    },
    {
      kind: 'voices',
      design: 'carousel',
      id: 'voices',
      navLabel: 'From the Sangha',
      eyebrow: 'From the Sangha',
      title: 'Sadhaks',
      titleEm: 'who have walked it.',
      items: [
        {
          text: 'I could never meditate before, but through this sadhana, for the first time, I was able to truly meditate. At times I felt very happy without any reason. My behaviour towards others changed. I have found some calmness inside. Somewhere I feel my spiritual journey got a proper beginning under Gurudev’s guidance.',
          name: 'Moumita',
        },
        {
          text: 'गुरुदेव अनीश जी की कृपा में साधना नियमित हो रही है। कभी अलग सी खुशबू महसूस होती है, कभी ज़ोर से झटके होते हैं, तो कभी रोने को आता है। खूब खूब धन्यवाद आप सभी का। हर हर महादेव।',
          name: 'Anjali Bavare',
          lang: 'hi',
        },
        {
          text: 'I have been practising the Panchakshari Sadhana for the past month. It has been an immensely helpful experience, bringing me a sense of inner peace and aiding my spiritual growth.',
          name: 'Rashmi Gupta',
        },
        {
          text: 'Pranams and dhanyavad for the excellent mandala session. Grateful to Gurudev, and to all at the Ashram, for this blessing. Saadho Namah Shivaya.',
          name: 'Balaji',
        },
      ],
    },
    {
      kind: 'schedule',
      design: 'days-light',
      id: 'schedule',
      navLabel: 'Dates & times',
      eyebrow: 'The schedule',
      title: 'Sadhana Schedule',
      zone: { offset: '+05:30', label: 'IST', yours: 'your time' },
      batches: [
        {
          id: 'hindi',
          label: 'Hindi Batch',
          lang: 'hi',
          localTime: { label: 'Check the time where you are', href: LOCAL_TIME_HREF_HINDI },
          sessions: [
            { name: 'The Initiation', day: 'Day 1', text: 'You are initiated into the sadhana and take the Sankalpa.', on: ['2027-02-13'], from: '06:30', to: '08:00' },
            { name: 'Collective Sadhana', day: 'Day 9 & Day 16', text: 'The Sangha meditates together and receives Gurudev’s guidance to deepen the sadhana.', on: SUNDAYS, from: '06:30', to: '07:30' },
            { name: 'The Culmination', day: 'Day 21', text: 'The Sankalpa culminates in the presence of Gurudev, on the eve of Mahashivratri.', on: ['2027-03-05'], from: '06:30', to: '08:00' },
          ],
        },
        {
          id: 'english',
          label: 'English Batch',
          lang: 'en',
          localTime: { label: 'Check the time where you are', href: LOCAL_TIME_HREF_ENGLISH },
          sessions: [
            { name: 'The Initiation', day: 'Day 1', text: 'You are initiated into the sadhana and take the Sankalpa.', on: ['2027-02-13'], from: '18:30', to: '20:00' },
            { name: 'Collective Sadhana', day: 'Day 9 & Day 16', text: 'The Sangha meditates together and receives Gurudev’s guidance to deepen the sadhana.', on: SUNDAYS, from: '18:30', to: '19:30' },
            { name: 'The Culmination', day: 'Day 21', text: 'The Sankalpa culminates in the presence of Gurudev, on the eve of Mahashivratri.', on: ['2027-03-05'], from: '18:30', to: '20:00' },
          ],
        },
      ],
      notes: [
        {
          label: 'In a time zone where these times don’t work?',
          text: 'The Ashram keeps the recording of each session available for 24 hours after it ends. Please make sure you watch it within that window.',
        },
      ],
      cta,
      note: 'Registration is open until 10\u00a0February\u00a02027. The sadhana begins on 13\u00a0February\u00a02027.',
    },
    {
      kind: 'faq',
      design: 'ask-dark',
      id: 'faq',
      navLabel: 'FAQs',
      // Prototype: draft eyebrow and title, pending editorial approval
      eyebrow: 'Before you join',
      title: 'Frequently asked questions',
      items: [
        { q: 'Who can join?', a: 'Anyone aged 14 and above.' },
        { q: 'Do I need any experience in sadhana?', a: 'No experience or special preparation is needed.' },
        {
          q: 'How much time does it need?',
          a: '30 minutes every day, a collective sitting on two Sundays, and the initiation and culmination sessions with Gurudev.',
        },
        {
          q: 'Which languages is it available in?',
          a: 'There is a Hindi batch and an English batch. Choose the one you are comfortable with.',
        },
        {
          q: 'Where do I take part?',
          a: [
            'Online, from wherever you are. All timings are in IST. ',
            // Prototype: to the schedule above, which shows each time in the reader's own zone,
            // until the page this link stands for exists
            { text: 'Check the time where you are', section: 'schedule' },
            '.',
          ],
        },
        { q: 'When do registrations close?', a: 'On 10 February 2027, three days before the sadhana begins.' },
        {
          q: 'What will I need?',
          a: 'A quiet corner where you can sit undisturbed for 30 minutes, good headphones, and your commitment to the 21 days.',
        },
        {
          q: 'Why are good headphones important?',
          a: 'This is a sound sadhana, and the quality of what you hear shapes the depth of the practice.',
        },
        { q: 'Are there any dietary restrictions?', a: 'No, there are none.' },
        { q: 'Will I be guided?', a: 'Yes. Once you receive the sadhana, you are guided in the practice.' },
        { q: 'When will I get the guided audio?', a: 'On Day 1, after your initiation with Gurudev.' },
        { q: 'What happens in the Collective Sadhana?', a: 'You meditate with the sangha and share your experiences.' },
        {
          q: 'What if I miss a day?',
          a: 'Gurudev’s guidance is to avoid breaking the rhythm, because continuity is what reprograms you from within. If you miss a day, begin again the next day.',
        },
        {
          q: 'Is it safe to do alongside my other practices?',
          a: 'Yes. You can leave a gap of about 30 minutes between the practices.',
        },
        {
          q: 'What if I have more questions?',
          a: ['Write to us at ', { text: EMAIL, href: `mailto:${EMAIL}` }, '.'],
        },
      ],
    },
  ],
  // Prototype: draft copy, pending editorial approval. The page's last word, after the questions
  closing: {
    design: 'linga',
    text: 'Make the sankalp.',
    note: [
      'For twenty-one days,',
      'I will sit with the sound of Shiva.',
      { text: 'Not by force, but by invitation.', accent: true },
      'So that on the Great Night,',
      'I am ready to receive.',
    ],
    cta,
    // A Shivalinga in watercolour over the page's last word
    painting: { ...PAINTINGS.lingaHalo },
    // The flame, should the painting be missing
    mark: 'flame',
  },
};
