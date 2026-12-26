/* Copy for the Satsang page (non-live), from ref/Satsang 1.1.docx.
   Each section carries its own photos and emblems, as the CMS will send them. Where a
   section lights its words one at a time, the copy is given in those pieces (phrases,
   sentences, lines), in reading order. */
import { PHOTOS } from '../../assets.js';

/*
  Minimal pass (11 Dec): eyebrows removed where they repeated the heading
  ("Invitation to Satsang", "The live Satsang", and "Beyond the words" for consistency),
  and buttons no longer repeat the heading above them ("Join on Sunday").
*/

export const hero = {
  photo: PHOTOS.satsangHero,
  title: 'Satsang with Gurudev',
  lede: 'For those with a question or a longing for presence—ready to leave borrowed noise and come home to their own truth.',
  // Date, time, language and format are shown by SatsangStrip along the bottom of the photo.
  join: 'Join on Sunday',
  joinLive: 'Join now',
  ask: 'Ask Gurudev',
};

export const intro = {
  title: 'Bring back who you really are',
  // Each phrase lights in turn as the section is read
  lede: ['Feeling stuck somewhere in life?', 'You are in the right place.'],
  // The layers: what you call yourself, the borrowed layers (which thin into mist), and what they are not
  layers: {
    lead: 'What you call yourself is mostly impressions gathered since childhood:',
    borrowed: ['borrowed beliefs,', 'borrowed dreams,', 'borrowed ideas of what success should look like.'],
    not: 'They are not you.',
  },
  // Painted in beneath the layers as they lift: the drop at rest in its ripples (Dhyan)
  emblem: 'dhyan',
  emphasis: 'Underneath, you are very pure.',
  after: 'In Satsang, even a small glimpse of your own truth dissolves many of these layers. Slowly, you come back to your real self.',
};

export const transmission = {
  photo: PHOTOS.transmission,
  title: 'Satsang is an energy transmission',
  quote:
    '“Satsang is not about content alone. If the vessel in you is ready, you receive the words that I speak. You receive the gaze through which I look at you. These are not just words. If your antennas can catch it, something is being transmitted from here. That is my whole objective.”',
  by: 'Gurudev Sri Anish',
  steps: [
    {
      n: '01',
      // The mind understanding: the drop shining over the waves, as understanding dawns
      emblem: 'gyan',
      photo: PHOTOS.listening,
      title: 'Listening',
      text: 'Your mind listens to the words and understands them.',
    },
    {
      n: '02',
      // The open heart, and the drop rising out of it
      emblem: 'bhakti',
      photo: PHOTOS.receiving,
      title: 'Receiving the transmission',
      text: 'If your heart is open, filled with reverence and devotion, receiving happens. A silent transmission of consciousness energy (Chaitanya) reaches you, even across thousands of kilometres, even through a screen.',
    },
    {
      n: '03',
      // The fire of transformation: the lotus from the mud, a flame at its heart
      emblem: 'sadhana',
      photo: PHOTOS.transformation,
      title: 'Transformation',
      text: 'What you only listen to, you may forget. What you receive becomes part of you. It goes into your cellular system, and that is how transformation happens.',
    },
  ],
};

export const live = {
  photo: PHOTOS.liveSatsang,
  title: 'Live Satsangs',
  // The live sentence lights to full ink as it is read; its echo only to a softer tone
  statement: {
    live: 'Live Satsang is a high-intensity transmission process.',
    echo: 'The recording carries it too, more softly.',
  },
  wishIntro: 'Through Satsang, it is Gurudev’s wish:',
  // Each wish with its emblem, painted on as it is reached
  wishes: [
    // Action: what was understood flows on as moving water
    { emblem: 'karma', text: 'To simplify life and make it more joyful.' },
    // Seeing: the Guru's fire, past ready-made answers
    { emblem: 'guru', text: 'To demystify spirituality, and make it real, accessible and experiential in everyday life.' },
    // Selfless action: an open hand giving the flame away
    { emblem: 'seva', text: 'To help each of us live our utmost potential.' },
  ],
};

export const everyone = {
  // "Satsang is for…", finished in turn by each person it is for, each with a photo,
  // and at last by "everyone", over the seekers in their field
  lead: 'Satsang is for',
  every: 'everyone',
  photo: PHOTOS.everyone,
  text: 'No prior spiritual background, special preparation, or age limit is required.',
  people: [
    { text: 'a student searching for direction', photo: PHOTOS.student },
    { text: 'a parent navigating the demands of life', photo: PHOTOS.parent },
    { text: 'a professional seeking balance and fulfilment', photo: PHOTOS.professional },
    { text: 'someone working through relationships or life’s uncertainties', photo: PHOTOS.uncertain },
    { text: 'a sadhak deepening their spiritual journey', photo: PHOTOS.sadhak },
  ],
};

export const testimonials = {
  title: 'What people have felt, in Satsang',
  // The featured voice comes first and is set large, then every third after it. A voice with a
  // photo turns the scene beside the voices to that moment of the ashram's life as it is read.
  items: [
    {
      name: 'Swati Khullar',
      quote:
        'Every word touched something deep inside. I am beginning to see how much of what we say and do comes from the ego. Please keep guiding us to move beyond it and know our real self. Deep gratitude.',
    },
    {
      name: 'Payal Madan',
      // First, and set large (if none is featured, the first voice is)
      featured: true,
      photo: PHOTOS.sangha,
      quote:
        'There’s never been a question that you haven’t offered a new perspective to. It’s extremely humbling to hear you speak, like I literally feel you turn our souls inside out and give it a good shake.',
    },
    {
      name: 'Vivek',
      quote:
        'With folded hands, I offer my gratitude. A quiet shift is happening within me, like your grace unfolding. Less seeking, less restlessness, a little more allowing of what is.\nIt is your kripa working silently within me. I bow in thankfulness, and pray to remain receptive and available to your guidance.',
    },
    {
      name: 'Aparna',
      photo: PHOTOS.seva,
      quote: 'Tears of joy and gratitude flowed with every word. We are so blessed to be in your presence and guidance.',
    },
    {
      name: 'Manisha',
      quote:
        'It felt like you spoke straight to my heart, bringing clarity and calm together. Grateful for the way you light our path so effortlessly.',
    },
    {
      name: 'Anjali Sachdeva',
      quote:
        'The Satsang felt so close to my own life that it made me look at my journey so far. I have picked up the sutras to weave into my life.',
    },
    {
      name: 'Harsha',
      photo: PHOTOS.ashram,
      quote:
        'Each time, Gurudev touches a chord. Only a realized Guru can share such deep truth so simply.\nPlease bless us to become ready. I bow at your lotus feet.',
    },
    {
      name: 'Sw Anand Vivek',
      quote:
        'Through these Satsangs, being compassionate and non-judgemental is slowly becoming natural, and my sadhana is deepening. Om Gurave Namah.',
    },
    {
      name: 'Parul',
      quote:
        'Thank you for helping me see beyond my limitations. Your tools and insights have changed how I see things. I feel blessed to be in your guidance.',
    },
  ],
};

export const join = {
  photo: PHOTOS.join,
  title: 'Join the Live Satsang with Gurudev',
  // The facts of every Satsang, shown in a row with dots between
  line: ['Every Sunday, 8:00 to 9:00 AM IST', 'Live', 'Online', 'Free'],
  join: 'Join on Sunday',
  joinLive: 'Join now',
  ask: 'Ask Gurudev',
  note: 'The live link opens after 7:30 AM on Satsang Sundays.',
  // Above the next Satsang's date (only the next is shown: the schedule can change)
  next: 'Next Satsang',
  // …and once its doors are open (Sunday from 7:30 AM IST)
  today: 'Today',
};

// Prototype: the hero panel study's draft copy, pending editorial approval.
export const satsangPanelCopy = {
  close: 'Close',
  sending: 'Sending',
  failure: 'We couldn’t send that just now. Please try again.',
  person: {
    name: { label: 'Name', missing: 'Please add your name' },
    email: { label: 'Email', missing: 'Please add your email', invalid: 'Please check your email' },
    phone: { label: 'WhatsApp number', missing: 'Please add your number', invalid: 'Please check your number' },
    city: { label: 'City', missing: 'Please add' },
    country: { label: 'Country', missing: 'Please choose' },
    dial: 'Country code',
  },
  join: {
    title: 'Join the Sunday Satsang',
    intro: 'Leave your details and you’ll receive the link to our WhatsApp group, where the live link is shared every Sunday.',
    done: {
      emblem: 'sangha',
      title: 'You are registered',
      text: 'One last step: join the Saadho Satsang WhatsApp group. Every Sunday, the link to the live Satsang is shared there.',
      note: 'Next Satsang: {when}. The live link opens after 7:30 AM.',
      action: 'Join the WhatsApp group',
      copy: 'Copy link',
      copied: 'Copied',
    },
  },
  ask: {
    question: 'What would you like to ask?',
    missing: 'Write your question here first',
    continue: 'Continue',
    edit: 'Edit',
    send: 'Send my question',
    done: {
      emblem: 'bhakti',
      title: 'Your question is on its way to Gurudev',
      text: 'Thank you for asking from the heart.',
    },
  },
};
