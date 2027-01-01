/*
  Every word of the Diksha page, by section, as the document has it (archive/docs/Diksha page content.docx), typographic marks included.
  They are what the designs of the playground are drawn with. A page draws these and never writes a word of its own.
  The page's own address on the site isn't made yet: no title or description here, for the document has none.

    hero        heading, lines [three phrases, one to a line], button { label, to }
    what        heading, hindi (the heading in Hindi), lead { hindi, english }, vow [{ hindi, english }, …], accent [2 phrases of the English vow], by
    welcome     heading, call, text, blessing
    path        heading, intro, steps [{ step, title, text, link? }], mail { label, href }
    prayer      heading, items [{ title, text }]
    guru        heading, lead, text, closing, button { label }
    know        heading, items [{ title, text }], link { label, href }
    remember    heading, intro, items [{ first, rest }]
    initiation  heading, paragraphs [4], rebirth { lead, lines [3], by }
    faq         heading, hindi, items [{ question, answer }], more { text, mail, href }
    closing     lines [2]
    request     opener, heading, intro, items [{ title, text }], promise, button { label }, back { before, link, after }

  What is in form only:
  - `step` ("Step 1") is the document's label of a step, without its colon. The button's "Button:" is the document's own mark and isn't here.
  - A remembrance is { first, rest }, divided at its first full stop, so that a design can set the short sentence apart. So is `guru`: `lead` is the
    seed's sentence, `text` what follows it. Put together with a space they are the document's words.
  - `hero.lines`, `rebirth.lines`, `request.back` are divided where the document's sentence breaks or turns to a link. Put together with a space they are the document's words.
  - `title` of an item is its first words, as the document sets them apart. A design may set it apart too; it needs no mark of its own.
  - `what.accent` are the words of the English vow that a design may set in gold (the last phrase of each of its two sentences). They are part of the vow, as it stands.
  - The Hindi: `what.hindi` is the heading, `what.lead.hindi` the line before the vow, and `what.vow[n].hindi` the vow's Hindi, each beside its English.

  A button is { label, to }; `to` is where it leads: '#path' is the section of the path (give it id="path"). The button of `guru` opens the request's window
  (given/RequestButton.jsx) and has no `to`.
*/
const OFFER = 'Offer your request for Diksha';

export const words = {
  hero: {
    heading: 'Diksha',
    lines: ['A Sacred Initiation.', 'A Silent Transmission.', 'A Second Birth.'],
    button: { label: 'See the path of preparation', to: '#path' },
  },

  what: {
    heading: 'What is Diksha?',
    hindi: 'दीक्षा क्या है?',
    lead: {
      hindi: 'दीक्षा शिष्य द्वारा की गई उद्घोषणा है',
      english: 'Diksha is a sacred declaration made by the disciple:',
    },
    vow: [
      {
        hindi: 'कि अब मैं सत्य, प्रेम, शांति और आनंद की ओर बढ़ता हूँ।',
        english: '“From this moment onward, I walk toward Truth, Love, Peace, and Bliss.',
      },
      {
        hindi: 'अब मैं गुरु चरणों से जुड़ता हूँ, गुरु वाणी को धारण करता हूँ और अंतर्मुखी होने का संकल्प लेता हूँ।',
        english: 'I surrender myself at the feet of the Guru, embrace the Guru’s teachings, and commit myself to the journey within.”',
      },
    ],
    accent: ['Truth, Love, Peace, and Bliss.', 'the journey within.”'],
    by: '– Gurudev Sri Anish',
  },

  welcome: {
    heading: 'Welcome, dear Sadhak',
    call: 'An inner call has come to you, urging you to receive the grace of Guru Diksha. This is a rare blessing. Receive it with reverence.',
    text: 'Diksha is far more than a single moment of initiation. It is a lifelong journey in which the Guru takes you under his guidance and lights each step towards your own true Self. Along the way, you also receive the grace and companionship of the Sangha’s Dikshith sadhaks, who walk this path beside you.',
    blessing: 'With folded hands and hearts full of love, we welcome you.',
  },

  path: {
    heading: 'The Path of Preparation',
    intro: 'To receive Diksha, a Sadhak must prepare the ground within. This path of preparation is a journey that unfolds through three steps, each deepening your inner Sadhana. A Sadhak must complete all three before requesting Diksha.',
    steps: [
      {
        step: 'Step 1',
        title: 'Namo Abhyas',
        text: 'Initiation into Namo Abhyas, a 30-minute daily practice to purify, activate and align the body, mind and energy. It lays the foundation for your inner journey.',
        link: { label: 'About Namo Abhyas', href: '/programs/namo-abhyas' },
      },
      {
        step: 'Step 2',
        title: 'Svabodh Retreat',
        text: 'Participation in the Svabodh Sadhana Retreat with Gurudev, where he initiates you into the Five Sacred Fires (Ishta, Guru, Sadhana, Sangha and Seva) and guides you on living them.',
        link: { label: 'About Svabodh', href: '/programs/svabodh' },
      },
      {
        step: 'Step 3',
        title: 'Three Months of Seva',
        text: 'A minimum of three months of selfless service with Saadho, offered in love and gratitude. In person at the Ashram or remotely, full time or part time.',
      },
    ],
    // Stands under the third step in the document, with nothing said of it
    mail: { label: 'programs@saadho.org', href: 'mailto:programs@saadho.org' },
  },

  prayer: {
    heading: 'From Prayer to Diksha',
    items: [
      { title: 'Your Request for Diksha', text: 'When all three steps are fulfilled in your journey, you may fill in the Diksha request form.' },
      { title: 'Gurudev’s Blessings', text: 'Every request is placed before Gurudev, and he shares his guidance for each one.' },
      { title: 'Receive Diksha', text: 'Those who are called will be invited to the Saadho Ashram, Dharamshala, to receive Diksha on Mahashivratri.' },
    ],
  },

  guru: {
    heading: 'The Guru knows when you are ready',
    lead: 'A seed does not choose its season; it trusts the one who tends it.',
    text: 'So too, a Sadhak cannot always see their own readiness. The Guru sees it, and waits with boundless love.',
    closing: 'In requesting Diksha, you offer your will at his feet and follow his guidance completely.',
    button: { label: OFFER },
  },

  know: {
    heading: 'Important to Know',
    items: [
      { title: 'Once a year', text: 'Diksha is conferred only once a year, on Mahashivratri.' },
      { title: 'In the Shiva Temple', text: 'The ceremony takes place in the Ashram’s Shiva Temple.' },
      { title: 'Strictly in person', text: 'Diksha is not offered online or at any other location.' },
    ],
    link: { label: 'About Mahashivratri at Saadho Ashram', href: '/programs/mahashivratri' },
  },

  remember: {
    heading: 'Eight Essential Remembrances from Gurudev',
    intro: 'To help you align with Diksha better',
    items: [
      { first: 'Diksha is not about becoming special.', rest: 'You take Diksha to become simple, empty, and available.' },
      { first: 'Diksha is not an addition to your life.', rest: 'It is a willingness to naturally let go of that which no longer takes you closer to truth.' },
      { first: 'Do not indulge in imitating a path or a person.', rest: 'Authenticity is the key here.' },
      { first: 'Your sincerity and longing matter more than your effort.', rest: 'Let your longing create a balance between effort and patience.' },
      { first: 'Respect your Sadhana, Sangha and Seva, but do not be proud of these.', rest: 'These are means in the beginning and then become your way of being.' },
      { first: 'The Guru does not walk for you.', rest: 'But the Guru walks with you and constantly fuels your longing.' },
      { first: 'What you resist will remain your teacher.', rest: 'What you accept with awareness will dissolve.' },
      { first: 'When confusion and doubt arise, stay close.', rest: 'To the Guru’s words if possible, but most importantly, to your own longing for truth and commitment to the path.' },
    ],
  },

  initiation: {
    heading: 'The Sacred Initiation',
    paragraphs: [
      'Diksha (Initiation) is the sacred resolve of the disciple to abide in awareness, to dwell in joy, and to live rooted in gratitude.',
      'It is a declaration to walk in harmony with all beings, to transcend the limited self, and to dedicate one’s life to the welfare of all creation.',
      'When this resolve becomes steady in the heart, by the grace of the Guru, the eyes of wisdom open, life finds its true direction, and the purpose of this sacred birth is revealed.',
      'With this, the disciple comes back to the real Self, the real home where Shiva and Shakti reside. Where all duality of the mind dissolves and where, the non-dual self alone becomes the whole.',
    ],
    // "Diksha is truly a rebirth — from illusion to truth from ignorance to knowing from bondage to eternal liberation." The document has no commas
    rebirth: {
      lead: 'Diksha is truly a rebirth —',
      lines: ['from illusion to truth', 'from ignorance to knowing', 'from bondage to eternal liberation.'],
      by: '– Sri Anish',
    },
  },

  faq: {
    heading: 'Questions & Answers',
    hindi: 'प्रश्नोत्तर',
    items: [
      {
        question: 'Can I request Diksha before completing all three steps?',
        answer: 'No. Initiation into Namo Abhyas, a Svabodh Sadhana Retreat with Gurudev and a minimum of three months of Seva must all be complete first.',
      },
      {
        question: 'Does my Seva have to be at the Ashram?',
        answer: 'No. Your three months of Seva can be offered in person at the Ashram or remotely, full time or part time.',
      },
      {
        question: 'Will I receive a new name?',
        answer: 'Yes. Gurudev gives you a new spiritual name. Your legal name continues to be used for all practical and official purposes.',
      },
      {
        question: 'Is there a daily commitment after Diksha?',
        answer: 'Yes. Gurudev initiates Sadhaks into a sacred Shiv–Shakti Dhyan, which is to be practised for 30 minutes daily.',
      },
      {
        question: 'I am already initiated in another Guru–Parampara. Can I still receive Diksha?',
        answer: 'Yes, if you are no longer following that lineage or the practices you received through your earlier Diksha. You may then offer your request for Diksha from Gurudev.',
      },
      {
        question: 'Can householders receive Diksha?',
        answer: 'Yes. Diksha is open to householders.',
      },
      {
        question: 'Is it necessary to live at the Ashram after receiving Diksha?',
        answer: 'No. After Diksha, Sadhaks are not required to live at the Ashram. You may continue your spiritual journey from wherever you are.',
      },
      {
        question: 'Are there any dietary restrictions after Diksha?',
        answer: 'No. There are no mandatory dietary restrictions. However, a gradual transition towards a sattvic diet is naturally supportive for Sadhana.',
      },
      {
        question: 'Are there any fees or required contributions?',
        answer: 'No. There are no fees or compulsory contributions for Diksha.',
      },
      {
        question: 'I have submitted the form. What happens next?',
        answer: 'Gurudev Sri Anish personally looks at every request, and his guidance is shared with you by email. Those who are called to receive Diksha are informed well in advance, allowing sufficient time to plan travel and other arrangements.',
      },
    ],
    more: { text: 'For anything else, write to', mail: 'programs@saadho.org', href: 'mailto:programs@saadho.org' },
  },

  closing: {
    lines: [
      'A sacred bond that carries you from illusion to truth, from ignorance to knowing, from bondage to eternal liberation.',
      'May each step on this path deepen your Sadhana, strengthen your connection with the Guru and kindle the Five Fires within.',
    ],
  },

  // The window that opens from the button of `guru`, before the request form (given/RequestButton.jsx draws it)
  request: {
    opener: OFFER,
    heading: 'Before you offer your request',
    intro: 'Please confirm that you have completed all three steps.',
    items: [
      { title: 'Namo Abhyas', text: 'I have been initiated into Namo Abhyas.' },
      { title: 'Svabodh Retreat', text: 'I have participated in a Svabodh Sadhana Retreat with Gurudev.' },
      { title: 'Seva', text: 'I have completed at least three months of Seva with Saadho.' },
    ],
    promise: 'By submitting my request for Diksha, I offer my will at the feet of the Guru and trust his guidance on when I am ready.',
    button: { label: 'Continue to the request form' },
    // "Still on the path? See the three steps and return once they are complete." The link closes the window and goes to #path
    back: { before: 'Still on the path?', link: 'See the three steps', after: 'and return once they are complete.' },
  },
};
