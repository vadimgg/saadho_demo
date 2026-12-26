import { getCollection, getEntry } from 'astro:content';
import { formNamed } from '#forms/formNamed.js';
import { paintingNamed } from '#lib/images.js';
import { subjectOf } from '#lib/talks/address.js';
import { checkFirst } from '#lib/talks/check.js';
import { countChoices, passes } from '#lib/talks/filters.js';
import { talksForPage, textForSearch } from '#lib/talks/load.js';

/** How many talks the page is built with: the newest large, and twelve. The rest are fetched. */
const FIRST = 13;

/** The talks: the page that finds them (its words are in content/site/talks.yaml, not in the page). */
export const talks = {
  name: 'Talks',
  titled: false,
  parts: {
    // How a talk is found: the head of the page
    find: {
      // One sky from night to morning: the search in the night, the subjects in the mist; one goes in
      daybreak: {},
    },
    // The head's own parts (find/README.md, "Its parts"). How one comes to subjects from it
    tags: {
      // Five places, each a door to several subjects
      places: {},
    },
    // Its search, at rest and in use
    search: {
      // A field in the night, under the title
      night: {},
    },
    // How every subject, language and length open
    filters: {
      // On the forms' sheet, unfolding from what was pressed
      sheet: {},
    },
    // How a talk stands in the list
    card: {
      // Two faces: its film, played where it stands, and what it is about
      details: {},
    },
    // How one goes on through the list
    more: {
      // A button at its foot that adds the next, and how many of all are on show
      button: {},
    },
  },
  attrs: {},
  holds: { title: false },
  async read(_, __, page) {
    const { first, ...words } = (await getEntry('talksPage', 'talks')).data;
    const { topics, tags } = (await getEntry('taxonomy', 'taxonomy')).data;
    const unknown = checkFirst(first, { topics, tags });
    if (unknown.length) throw new Error(unknown.join('\n'));

    const entries = await getCollection('talks');
    const all = talksForPage(entries);
    const texts = new Map(textForSearch(entries).map((text) => [text.id, text]));
    const chosen = subjectOf(topics, page.subject);
    const on = all.filter((talk) => passes(talk, chosen));
    return {
      base: `/${page.id}`,
      // With a subject its title is the subject's
      title: page.ownTitle,
      subject: page.subject ?? null,
      topics,
      tags: tags.map(({ key, name }) => ({ key, name })),
      first,
      words: { ...words, daybreak: { ...words.daybreak, painting: await paintingNamed(words.daybreak.painting) } },
      // For a question no talk answers
      ask: words.features.ask ? await formNamed('ask') : null,
      built: {
        talks: on.slice(0, FIRST).map((talk) => ({ ...talk, ...texts.get(talk.id) })),
        total: on.length,
        all: all.length,
        counts: countChoices(all, topics, tags, chosen),
      },
      // Without script there is no "Show more talks": the rest of a subject's as plain links
      rest: page.subject ? on.slice(FIRST).map(({ id, title }) => ({ id, title })) : [],
    };
  },
};
