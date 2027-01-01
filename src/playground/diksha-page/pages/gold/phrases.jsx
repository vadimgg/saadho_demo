/** A phrase that stays on one line. */
export const whole = (phrase) => phrase.replaceAll(' ', '\u00a0');
/** A text whose `phrases` each stay on one line: it breaks between them, by sense. No letter of it is changed. */
const keep = (text, ...phrases) => phrases.reduce((said, phrase) => said.replace(phrase, whole), text);

/**
 * The page's words as they are, with the places where a line may not break: the declaration in both tongues, the seed’s sentence, and the last words, which stand
 * line under line as the rebirth's do.
 */
export function inPhrases(words) {
  const { what, path, guru, remember, closing } = words;
  const [first, second] = what.vow;
  const [namo, ...others] = path.steps;
  return {
    ...words,
    what: {
      ...what,
      vow: [
        { hindi: keep(first.hindi, 'कि अब मैं सत्य, प्रेम,', 'शांति और आनंद की ओर बढ़ता हूँ।'), english: keep(first.english, '“From this moment onward,', 'I walk', 'Love, Peace, and Bliss.') },
        {
          hindi: keep(second.hindi, 'अब मैं गुरु चरणों से जुड़ता हूँ,', 'गुरु वाणी को धारण करता हूँ', 'और अंतर्मुखी होने का संकल्प लेता हूँ।'),
          english: keep(second.english, 'at the feet of the Guru,', 'embrace the Guru’s teachings,', 'and commit myself', 'to the journey within.”'),
        },
      ],
    },
    path: {
      ...path,
      intro: keep(path.intro, 'before requesting Diksha.'),
      // A word joiner after the hyphen: "30-minute" is not parted
      steps: [{ ...namo, text: namo.text.replace('30-minute', '30-\u2060minute') }, ...others],
    },
    guru: { ...guru, lead: keep(guru.lead, 'its season;', 'it trusts the one who tends it.'), text: keep(guru.text, 'with boundless love.') },
    remember: { ...remember, items: remember.items.map(({ first, rest }) => ({ first, rest: keep(rest, 'commitment to the path.') })) },
    closing: { lines: [<LastWords key="last" text={closing.lines[0]} />, closing.lines[1]] },
  };
}

/** "A sacred bond that carries you from … to …, from … to …, from … to …": each "from" begins a line. */
const LastWords = ({ text }) =>
  text.split(/ (?=from )/).map((line, i) => (
    <span key={line} className="gold-end__line">{i > 0 && ' '}{line}</span>
  ));
