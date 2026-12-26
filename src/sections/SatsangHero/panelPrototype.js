// Prototype: replace these adapters with the registration and question endpoints.
// The delay previews sending. Answers stay on the page and the invite uses a reserved domain.
const PREVIEW_INVITE = 'https://example.invalid/saadho-satsang';
const PREVIEW_SEND_MS = 1500;

function previewSend(result, { signal }) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    function abort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve(result);
    }, PREVIEW_SEND_MS);
    signal.addEventListener('abort', abort, { once: true });
  });
}

export const previewJoin = (_answers, options) => previewSend({ inviteUrl: PREVIEW_INVITE }, options);
export const previewQuestion = (_answers, options) => previewSend(undefined, options);
