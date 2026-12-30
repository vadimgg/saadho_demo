import { getCollection, getEntry } from 'astro:content';
import { formNamed } from '#forms/formNamed.js';
import { piecesOf } from '#components/talks/read/piecesOf.js';
import { faceOf } from './faces.js';
import { talksForPage, textForSearch, transcriptsToRead, withUnread } from './load.js';
import { nextTalks } from './next.js';

/** While you work (make dev) a draft has its page, to be read before it is let into the lists; the built site has none. */
export const drafts = { drafts: import.meta.env.DEV };

/** What comes after each talk (next.js), from the site's own content. */
export async function nextOfTalks() {
  const entries = await getCollection('talks');
  const { tags } = (await getEntry('taxonomy', 'taxonomy')).data;
  const { short, next: words } = (await getEntry('talksPage', 'talks')).data;
  return nextTalks({
    talks: talksForPage(entries, drafts),
    files: new Map(entries.map(({ id, data }) => [id, data])),
    names: Object.fromEntries(tags.map(({ key, name }) => [key, short[key] ?? name])),
    words,
  });
}

/**
 * The page of each talk, at the name of its file in content/talks, as a route's getStaticPaths takes them.
 * props: { page: what SiteLayout is given,
 *          said: [{ language, isRaw, lines }], what is said, in each language it can be read in,
 *          content: the rest of what TalkPage is given }
 */
export async function talkPages() {
  const entries = await getCollection('talks');
  const texts = new Map(textForSearch(entries, drafts).map((text) => [text.id, text]));
  const { tags } = (await getEntry('taxonomy', 'taxonomy')).data;
  const { features, card, list, next, talk: own, read, sharing, subjects, theater } = (await getEntry('talksPage', 'talks')).data;
  const transcripts = new Map(features.read ? (await getCollection('transcripts')).map(({ id, data }) => [id, data]) : []);
  const { theme, marks, section } = (await getEntry('pages', 'talks')).data;
  const ask = features.ask ? await formNamed('ask') : null;
  const { nextOf, fullTalkOf } = features.next ? await nextOfTalks() : {};
  const named = (key) => tags.find((t) => t.key === key).name;
  /** One that comes after another is told there as a list tells it, and its picture is cut round the face. */
  const told = (one) => {
    const [talk] = withUnread([one.talk], transcripts, features.two);
    return { ...one, talk: { ...talk, ...texts.get(talk.id), face: faceOf(talk.id) } };
  };
  return talksForPage(entries, drafts).map((talk) => {
    const said = transcriptsToRead(talk, transcripts, features.two);
    const after = nextOf?.(talk.id).map(told) ?? [];
    return {
      params: { slug: talk.id },
      props: {
        page: { title: talk.title, description: texts.get(talk.id)?.summary, theme, marks, section, draft: true },
        said,
        content: {
          talk: { ...talk, ...texts.get(talk.id) },
          tags: talk.tags.map((key) => ({ key, name: named(key) })),
          names: Object.fromEntries([...talk.tags, ...after.flatMap((one) => one.talk.tags)].map((key) => [key, named(key)])),
          // With its first sentence, which the page shows before the rest is read from its HTML
          said: said.map(({ language, isRaw, lines }) => ({ language, isRaw, begins: piecesOf(lines, talk.seconds)[0].text })),
          next: after,
          fullTalk: fullTalkOf?.(talk.id) ?? null,
          ask,
          words: { features, card, list, next, talk: own, read, sharing, theater, subjects: { hi: subjects.hi, en: subjects.en } },
        },
      },
    };
  });
}
