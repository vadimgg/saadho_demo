/**
 * The subjects as a few places, each a door to several of them (`places` in content/site/talks.yaml),
 * for any head that shows them so. It says nothing of how a place looks.
 * head: what a head is given (src/sections/Talks/find/README.md)
 * Returns
 *   places: [{ name, hint, keys, topics, isOpen, open() }], in the content's order. `keys` are its
 *           topics, `topics` those with talks just now. A topic no place names stands in the first.
 *           `open` shows the talks on any of them, a step that Back undoes
 *   here:   the open one: chosen itself, or by a subject in it. null at the whole
 *   name:   what is on show: the subject, else the place. null at the whole
 *   inside: the subjects to go on to: the place's topics, or the tags of the topic on show
 *   back:   one step up, { to: its name, link }: `link` goes on an <a>, or a button where it has no
 *           address. A tag leads to its topic, a topic to its place, a place to everything
 */
export function usePlaces({ words, subject, everything, topics, among, choose }) {
  const placed = new Set(words.places.flatMap((place) => place.subjects));
  const left = topics.map((t) => t.key).filter((key) => !placed.has(key));
  const topic = topics.find((t) => t.open);
  const isOpen = (keys) => (topic ? keys.includes(topic.key) : Boolean(among?.every((key) => keys.includes(key))));

  const places = words.places.map(({ name, hint, subjects }, i) => {
    const keys = i ? subjects : [...subjects, ...left];
    return {
      name,
      hint,
      keys,
      topics: keys.map((key) => topics.find((t) => t.key === key)).filter(Boolean),
      isOpen: isOpen(keys),
      open: () => choose({ among: keys }),
    };
  });
  const here = places.find((place) => place.isOpen) ?? null;

  const back = subject?.isTag && topic
    ? { to: topic.name, link: topic.link }
    : subject && here
      ? { to: here.name, link: { onClick: here.open } }
      : { to: words.heads.allTalks, link: everything.link };
  return { places, here, name: subject?.name ?? here?.name ?? null, inside: (subject ? topic?.tags : here?.topics) ?? [], back };
}
