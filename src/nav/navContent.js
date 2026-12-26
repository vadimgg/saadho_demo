import { createContext, useContext } from 'react';

/*
  The navigation's content, as every part that shows it reads it (the header, the phone menu, the
  bottom bar and their cards). It is written in content/site, checked there (navSchema.js) and handed
  to SiteChrome by readNav.js.
*/

/**
 * @typedef {{ label: string, href: string }} NavLink
 * @typedef {NavLink & { note?: string }} NavPage   note: a quiet word after its name (LinkName)
 * @typedef {{ label: string, items: NavPage[] }} NavGroup   label: '' for pages without a title
 * @typedef {NavLink & {
 *   key: string,            safe as an id; what the current page's section matches
 *   groups: NavGroup[],     its pages: with any, a panel on laptops and a level on phones;
 *                           with none, a plain link
 *   items: NavPage[],       the same pages in one list
 *   more?: NavLink & { hint: string },   a helpful link under them
 *   photo?: { src: string, alt: string, position?: string, focus?: string },
 *                           beside the pages on laptops, under them on phones
 * }} NavSection
 * @typedef {{
 *   sections: NavSection[], donate: NavSection,
 *   panels: NavSection[],   those of them that have pages
 *   live: { section: string, label: string, href: string },
 *   tabBar: (NavLink & { key: string, icon: string, panel: NavSection | null })[],
 *                           panel: its section, when that has pages: they open above the bar
 *   menu: { label: string, open: string, close: string },
 *   signIn: object, account: NavLink & { items: NavLink[], signOut: string },
 * }} NavContent             signIn: content/site/sign-in.yaml
 */

/** The content with what follows from it filled in: here rather than on the server, so the page
    carries each section once. */
export function completed(nav) {
  const withItems = (s) => ({ ...s, items: s.groups.flatMap((g) => g.items) });
  const sections = nav.sections.map(withItems);
  const donate = withItems(nav.donate);
  const panels = [...sections, donate].filter((s) => s.items.length > 0);
  const tabBar = nav.tabBar.map(({ section, ...tab }) => {
    if (!section) return { ...tab, panel: null };
    const s = sections.find((x) => x.key === section);
    return { key: s.key, label: s.label, href: s.href, ...tab, panel: s.items.length > 0 ? s : null };
  });
  return { ...nav, sections, donate, panels, tabBar };
}

export const NavContentContext = createContext(null);

/** The navigation's content (NavContent, above). */
export const useNavContent = () => useContext(NavContentContext);
