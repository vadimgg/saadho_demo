import { getCollection } from 'astro:content';
import { SMALL_TAGS } from './smallTags.js';

/** The ids of a page's sections, from what its file says. */
export const idsIn = (body) => [...body.matchAll(/<(\w+)\s[^>]*?\bid="([^"]*)"/g)].filter(([, tag]) => !(tag in SMALL_TAGS)).map(([, , id]) => id);

/**
 * Checks where a link on `page` leads: an address as one is written, and where it names a section
 * ("#schedule", "/programs/panchakshari#schedule"), one that is there. Else throws. A page that isn't
 * there doesn't stop the build: pages link to others still to be made
 * (checks/content/links.test.js lists those).
 */
export async function leadsTo(href, page) {
  if (!/^(#.|\/(?!\/)|https?:\/\/|mailto:|tel:)/.test(href)) {
    throw new Error(`has a link to "${href}". An address is a section of this page, "#schedule", a page of the site, "/programs", or a whole one, "https://…"`);
  }
  if (!/^[#/]/.test(href)) return;
  const [path, section] = href.split('#');
  const name = path ? path.slice(1) : page.id;
  const other = (await getCollection('pages')).find((p) => p.id === name);
  if (!section || !other) return;
  const ids = idsIn(other.body);
  if (!ids.includes(section)) throw new Error(`links to ${href}, but ${path ? 'that' : 'this'} page has no section with id="${section}". It has ${ids.join(', ')}`);
}
