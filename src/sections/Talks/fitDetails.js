/* The room a card has for its details (CardsDetails). Titles, widths and type differ from card to
   card, so it is measured, not counted. */

const lineOf = (el) => parseFloat(getComputedStyle(el).lineHeight);

/** Cuts words to as many whole lines as `room` holds; returns the height they take. */
function cut(el, room) {
  el.hidden = false;
  const lines = Math.floor((room + 1) / lineOf(el));
  el.hidden = lines < 1;
  if (lines < 1) return 0;
  el.style.setProperty('--lines', lines);
  return el.getBoundingClientRect().height;
}

/**
 * Where the film goes as it draws back into the card's corner (--x, --y, --k on the card), and how much
 * of the words there is room for: the summary first, then as many questions as fit, each at least
 * two lines of it. Returns whether a question was left out.
 */
export function fitDetails(card) {
  const film = card.querySelector('.card-details__film');
  const { offsetWidth: width, offsetHeight: height } = film;
  if (!width) return false;
  const small = parseFloat(getComputedStyle(card).getPropertyValue('--small'));
  const scale = small / width;
  card.style.setProperty('--k', scale);
  card.style.setProperty('--x', `${card.offsetWidth - small - film.offsetLeft}px`);
  card.style.setProperty('--y', `${card.offsetHeight - height * scale - film.offsetTop}px`);

  const words = card.querySelector('.card-details__words');
  const summary = card.querySelector('.card-details__summary');
  const questions = [...card.querySelectorAll('.talk-question')];
  // On the wide card the questions stand beside the summary, in a column of their own
  const beside = getComputedStyle(words).display === 'grid';
  let room = words.clientHeight;
  if (summary) {
    const took = cut(summary, room);
    if (!beside) room -= took;
  }
  let left = false;
  questions.forEach((question) => {
    question.hidden = false;
    const text = question.querySelector('.cut');
    text.style.removeProperty('--lines');
    const line = lineOf(text);
    const lines = Math.round(text.getBoundingClientRect().height / line);
    const gap = parseFloat(getComputedStyle(question).marginTop);
    if (left || room - gap < line * Math.min(lines, 2)) {
      question.hidden = true;
      left = true;
      return;
    }
    room -= gap + cut(text, room - gap);
  });
  return left;
}
