/* Copy for the Satsang page's hero and its Join and Ask panels, from ref/Satsang 1.1.docx.
   The rest of the first design's copy is kept in the satsang-v1 archive (see README). */
import { PHOTOS } from '../../assets.js';

export const hero = {
  // photo: { src, alt, position, positionNarrow? }. positionNarrow is the framing (object-position)
  // for the stacked layout on phones and tablets, when it differs from `position`.
  photo: { ...PHOTOS.satsangHero, positionNarrow: '40% 30%' },
  title: 'Satsang with Gurudev',
  lede: 'For those with a question or a longing for presence—ready to leave borrowed noise and come home to their own truth.',
  // Date, time, language and format are shown by SatsangStrip along the bottom of the photo.
  join: 'Join on Sunday',
  joinLive: 'Join now',
  ask: 'Ask Gurudev',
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
