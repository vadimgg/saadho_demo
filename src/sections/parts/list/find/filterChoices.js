import { byPlace } from './inPlaces.js';

/**
 * What the filter's dropdowns offer, given a head's props (src/sections/parts/list/find/README.md, "Its parts"): for
 * `FilterDropdown`, in the line under the search (studies/talks/TagsSelects) and in the search's pill (SearchFiltered).
 */

/** The language: English and Hindi, nothing chosen first. What would leave no talk can't be chosen. null where the page has none */
export function languageChoice({ words, ways, choose }) {
  const way = ways.find((one) => one.key === 'language');
  if (!way) return null;
  return {
    label: words.heads.languageName,
    plain: true,
    value: way.value ?? '',
    options: way.options.filter((option) => option.value).map(({ value, label, lang, count }) => ({ value, label, lang, disabled: !count && value !== way.value })),
    onChange: (value) => choose({ [way.key]: value || null }),
  };
}

/** The topics, with "Topics" first to take the choice off. While something is searched for, a choice changes where it is looked for */
export function topicsChoice({ words, topics, everything, search, choose }) {
  const open = topics.find((topic) => topic.open) ?? null;
  const pick = (change) => choose(search.q?.trim() ? { ...change, q: search.q } : change);
  return {
    label: words.heads.topics,
    value: open?.key ?? '',
    // Under the five places' names, as the subjects have always stood, each place's in the order of the alphabet (content/site/talks.yaml, `places`); their lines are not said
    options: byPlace(topics, words.places).flatMap(({ name, topics: inPlace }) => [...inPlace].sort((a, b) => a.name.localeCompare(b.name)).map((topic) => ({ value: topic.key, label: topic.name, group: name }))),
    onChange: (key) => pick(key ? topics.find((topic) => topic.key === key).change : everything.change),
  };
}
