import { getCollection, getEntry } from 'astro:content';
import { countChoices } from './talks/filters.js';
import { talksForPage } from './talks/load.js';
import { say } from './talks/tell.js';

/**
 * Every page the site has from content/pages, as a route's getStaticPaths takes them: one for each
 * file, at its address. The page of the talks is also built once for each of its subjects,
 * /talks/on/anger, with that subject chosen and named in its title.
 * props: { page: its entry, data: its front matter, subject?: a topic's or a tag's key }
 */
export async function sitePages() {
  const pages = await getCollection('pages');
  const own = pages.map((page) => ({ params: { slug: page.id }, props: { page, data: { ...page.data, ownTitle: page.data.title } } }));
  const talks = pages.find((page) => /<Talks\b/.test(page.body));
  if (!talks) return own;
  const { titleOn, descriptionOn } = (await getEntry('talksPage', 'talks')).data;
  const { topics, tags } = (await getEntry('taxonomy', 'taxonomy')).data;
  const counts = countChoices(talksForPage(await getCollection('talks')), topics, tags);
  const on = [...topics.map((t) => ({ ...t, n: counts.topics[t.key] })), ...tags.map((t) => ({ ...t, n: counts.tags[t.key] }))]
    .filter(({ n }) => n)
    .map(({ key, name, n }) => ({
      params: { slug: `${talks.id}/on/${key}` },
      props: { page: talks, subject: key, data: { ...talks.data, ownTitle: talks.data.title, title: say(titleOn, { subject: name }), description: say(descriptionOn, { subject: name, n }) } },
    }));
  return [...own, ...on];
}
