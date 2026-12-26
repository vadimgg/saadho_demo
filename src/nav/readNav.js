import { getEntry } from 'astro:content';
import { photoNamed } from '#lib/images.js';

/**
 * The site's navigation and footer as their islands take them, from content/site, for the page of
 * `section` (its key, or none). Each is only what its island draws: the browser is sent both.
 *   nav:    { sections, donate, live, tabBar, menu, signIn, account } (navContent.js)
 *   footer: { quote, social, moreLinks, fewerLinks, copyright, plain, columns } (FooterLinks)
 */
export async function readNav(section) {
  const [{ data: navigation }, { data: words }, { data: access }] = await Promise.all([
    getEntry('navigation', 'navigation'),
    getEntry('footer', 'footer'),
    getEntry('signIn', 'sign-in'),
  ]);

  const withPhoto = async (s) => {
    if (!s.photo) return s;
    const { src, alt, position, focus } = await photoNamed(s.photo).catch((e) => {
      throw new Error(`content/site/navigation.yaml, "${s.label}": ${e.message}`);
    });
    return { ...s, photo: { src, alt, position, focus } };
  };
  const [donate, ...sections] = await Promise.all([navigation.donate, ...navigation.sections].map(withPhoto));

  const keys = [...sections, ...navigation.tabBar].map((s) => s.key).filter(Boolean);
  if (section && !keys.includes(section)) {
    throw new Error(`a page says its section is "${section}", and content/site/navigation.yaml has no such section: they are ${keys.join(', ')}`);
  }

  // The footer: the sections without pages together as plain links, and Donate; each with pages in
  // a column of its own, one of them with the footer's own links under them
  const { terms, ...footer } = words;
  const listed = [...sections, donate];
  const columns = listed.filter((s) => s.groups.length > 0).map(({ key, label, href, groups }) => ({ key, label, href, groups }));
  const home = columns.find((c) => c.key === terms?.under);
  if (terms && !home) {
    throw new Error(`content/site/footer.yaml: terms are under "${terms.under}", which isn't a section with pages in navigation.yaml`);
  }
  if (home) home.groups = [...home.groups, { label: terms.label, items: terms.links }];
  const plain = listed.filter((s) => s.groups.length === 0).map(({ label, href }) => ({ label, href }));

  return { nav: { ...navigation, sections, donate, ...access }, footer: { ...footer, plain, columns } };
}
