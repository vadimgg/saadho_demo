import { useLayoutEffect } from 'react';

/** The theme a page wears when its content names none (styles/theme.css, Page themes). */
export const DEFAULT_PAGE_THEME = 'dusk';

/**
 * Puts a page's colour theme on <html> as data-theme, so everything outside the page (the
 * header, the menus, the footer) wears it too. A layout effect, so a page is painted in its
 * own theme and never flashes another's first; removed when the page goes or the theme
 * changes, so the next page starts from the base palette. A name with no CSS wears the base.
 */
export function usePageTheme(name) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = name;
    return () => delete root.dataset.theme;
  }, [name]);
}
