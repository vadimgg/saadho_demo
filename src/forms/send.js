/*
  Where each form's answers go, by the form's name (its file in content/forms). A send is
    (answers, { signal }) => Promise of what the panel says next
  It resolves once the answers are safely kept, and rejects when they aren't: the panel then says
  so, and keeps what was written. `signal` stops it when the panel is closed before it is done.

  Prototype: nothing is sent. Each waits a moment, as sending would, and the answers stay on the
  page. A real endpoint is a fetch() in its place, and must return:

    join   answers { name, email, phone, city, country }
           → { inviteUrl }, the https:// address of the WhatsApp group
    ask    answers { question, name, email, phone, city, country }
           → nothing; only that it was received

  phone is "+91 98765 43210" and country two letters, "IN". A response that isn't ok must be thrown:
  fetch() doesn't by itself.
*/

const PREVIEW_MS = 1500;
// Prototype: an address of a domain reserved for examples, which goes nowhere
const PREVIEW_INVITE = 'https://example.invalid/saadho-satsang';

/** Prototype: a send that keeps nothing, and answers with `result`. */
const pretend = (result) => (_answers, { signal }) =>
  new Promise((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', stop);
      resolve(result);
    }, PREVIEW_MS);
    if (signal.aborted) stop();
    else signal.addEventListener('abort', stop, { once: true });
  });

const SENDS = {
  join: pretend({ inviteUrl: PREVIEW_INVITE }),
  ask: pretend(),
};

/** Whether it is said here where a form goes (formNamed asks, as the site builds). */
export const hasSend = (form) => Object.hasOwn(SENDS, form);

/** Sends a form's answers. */
export const send = (form, answers, options) => SENDS[form](answers, options);
