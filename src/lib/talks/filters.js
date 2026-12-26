/* Which talks a choice leaves, and how many each further choice would.

   The subject is one choice: a topic, or a tag, or any of several topics (`among`). A tag shows every
   talk that carries it, wherever it is filed, so with a tag chosen the topic is only where the reader
   came from. `only` is a list of the reader's own: a Set of ids. */

export const LENGTHS = {
  short: (seconds) => seconds < 600,
  medium: (seconds) => seconds >= 600 && seconds <= 1800,
  long: (seconds) => seconds > 1800,
};

const onSubject = (talk, { topic, tag, among, only }) =>
  only ? only.has(talk.id) : tag ? talk.tags.includes(tag) : topic ? talk.topics.includes(topic) : !among || talk.topics.some((key) => among.includes(key));
const inLanguage = (talk, { language }) => !language || talk.language === language;
const ofLength = (talk, { length }) => !length || LENGTHS[length](talk.seconds);

export const passes = (talk, chosen) => onSubject(talk, chosen) && inLanguage(talk, chosen) && ofLength(talk, chosen);

/** How many talks each choice would show if it were made now, the other choices staying as they are. */
export function countChoices(talks, topics, tags, chosen = {}) {
  const zeros = (keys) => Object.fromEntries(keys.map((key) => [key, 0]));
  const counts = { topics: zeros(topics.map((t) => t.key)), tags: zeros(tags.map((t) => t.key)), languages: {}, lengths: zeros(Object.keys(LENGTHS)) };
  for (const talk of talks) {
    counts.languages[talk.language] ??= 0;
    const subject = onSubject(talk, chosen), language = inLanguage(talk, chosen), length = ofLength(talk, chosen);
    if (language && length) {
      for (const key of talk.topics) counts.topics[key]++;
      for (const key of talk.tags) counts.tags[key]++;
    }
    if (subject && length) counts.languages[talk.language]++;
    if (subject && language) for (const key in LENGTHS) if (LENGTHS[key](talk.seconds)) counts.lengths[key]++;
  }
  return counts;
}
