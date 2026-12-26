import { useMemo } from 'react';
import { NavContentContext, normalizeNav } from './navContent.js';

/**
 * Supplies the navigation content to everything inside it (header, phone menu, bottom
 * bar, footer). content: as written in navData.js, or as the CMS returns it; it is
 * checked once here (normalizeNav), and again only when it changes.
 */
export function NavContentProvider({ content, children }) {
  const nav = useMemo(() => normalizeNav(content), [content]);
  return <NavContentContext.Provider value={nav}>{children}</NavContentContext.Provider>;
}
