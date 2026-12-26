import { createContext, useContext } from 'react';
import { DEFAULT_NAV } from './navData.js';
import { TAB_ICONS } from './tabbar/tabIcons.js';
import { slug, text, uniqueKey, warnIn } from '../../lib/content.js';

/*
  The navigation's content, checked once and shared with every part that shows it
  (header, phone menu, bottom bar, footer). Components never import the data directly:
  they read it with useNavContent(), so when it comes from the CMS (later, fetched and
  passed to <NavContentProvider>), nothing else changes.

  normalizeNav() takes the content as an editor (or the CMS) wrote it and returns one
  dependable shape: missing pieces dropped with a warning in development, keys made
  safe to use as ids and kept unique, shortcuts pointing at real sections or pages,
  pages gathered into their groups. References between parts (live, tabBar, footer) may
  use a section's key as the editor wrote it ("Meet Gurudev") or as it ends up
  ("meet-gurudev"); both find it.
*/

/**
 * @typedef {{ label: string, href: string }} NavLink
 * @typedef {NavLink & { note?: string }} NavPage
 *   note: a word or two about a section's page, not part of its name ("Foundational"):
 *         drawn after the name in a quieter voice wherever the page is listed (LinkName)
 * @typedef {{ label: string, items: NavPage[] }} NavGroup
 *   label: a small title over its links; '' for links that stand without one
 * @typedef {{ src: string, alt: string, position?: string, focus?: string }} NavPhoto
 *   position: how the photo is framed (CSS object-position)
 *   focus:    where its colour starts to bloom (the person's face), e.g. '56% 45%'
 *   (A bare address is accepted too, as { src }.)
 * @typedef {{
 *   key: string,              unique, safe as an id; also what the current page matches
 *   label: string,
 *   href: string,             the section's own page (the link itself)
 *   items: NavPage[],         all its pages, in order: with any, a panel on laptops and a
 *                             level on phones; with none, a plain link
 *   groups: NavGroup[],       the same pages, in their groups, for showing them
 *   footer: { hint: string, label: string, href: string } | null,   a helpful line under them
 *   photo: NavPhoto | null,   beside the pages on laptops, under them on phones
 * }} NavSection
 * @typedef {{ key: string, label: string, href: string, icon: string | null, panel: NavSection | null }} TabLink
 *   icon:  one of the bar's brush drawings (tabIcons.js), or null (an unknown name)
 *   panel: its section, when that has pages: they open in a small card above the bar (as
 *          they open a panel on laptops and a level in the menu). null: a plain link
 * @typedef {{
 *   sections: NavSection[],   header order
 *   donate: NavSection | null,
 *   panels: NavSection[],     sections, then Donate, that have pages: what opens a panel
 *                             (laptops) or a level (phones); a section without pages is a plain link
 *   live: { section: string, label: string, href: string } | null,
 *   tabBar: (TabLink & { before: (TabLink & { milestone: string }) | null })[],
 *                             at most 4, each key once; before is what the shortcut shows
 *                             until the person has that milestone (user.milestones)
 *   account: { label: string, href: string, items: NavLink[], signOut: string },
 *                             My Sadhana Space: its name, its home, its pages, and the
 *                             words on its way out
 *   signIn: { label: string, title?: string, lede?: string, agree?: string, links: { label, href }[] },
 *                             the way in, the welcome and line above the form, and the
 *                             words under it that name the terms (agree, then the links)
 *   footer: { note?: string (a line above the quote, if any), quote: string,
 *             social: { key: 'youtube' | 'instagram' | 'facebook' | 'email', label: string, href: string }[], moreLinks: string, fewerLinks: string, copyright: string,
 *             sections: NavSection[], terms: { under: string, label: string, links: NavLink[] } | null },
 *                             its words, and the sections it lists (Donate may be among them)
 * }} NavContent
 *
 * The CMS sends the same shape, except that:
 *   sections[].items     may hold groups among the pages: { label, items: NavPage[] }
 *   live.section, tabBar[].section and footer.sections name sections by key:
 *     { live: { section, label?, href? }, footer: { sections?: [key…] } }
 *   tabBar[]             is { section, icon, label? } for a section, or { key, label, href,
 *                        icon } for a page, and may add before: { milestone, key, label,
 *                        href, icon }
 *   footer               may be a bare list of section keys (the older shape)
 */

/** Keys the navigation itself uses for its own levels and cards. */
const RESERVED = new Set(['account', 'signin']);
/** The bottom bar has five places: four shortcuts, then Menu. */
const TAB_SHORTCUTS = 4;
/** Words the navigation can't do without, should the content leave them out. */
const FALLBACK = { live: 'Live', account: 'My Sadhana Space', signIn: 'Sign in', signOut: 'Sign out' };
/** Drawings a shortcut may use. */
const SHORTCUT_ICONS = new Set(Object.keys(TAB_ICONS));

const warn = warnIn('nav content');

function toLink(raw, where) {
  const label = text(raw?.label);
  const href = text(raw?.href);
  if (label && href) return { label, href };
  warn(`${where}: a link needs a label and an address, so it was left out`, raw);
  return null;
}

/** A section's page: its link, and its note if it has one. */
function toPage(raw, where) {
  const link = toLink(raw, where);
  const note = text(raw?.note);
  return link && note ? { ...link, note } : link;
}

/**
 * A section's pages: links, and groups of links ({ label, items }). Links before the first
 * group stand in a group with no label; links after a group stand in a new one. Empty groups
 * are dropped. Returns the groups, so that the flat list is all of their links in order.
 */
function toGroups(rawItems, where) {
  const groups = [];
  (Array.isArray(rawItems) ? rawItems : []).forEach((r, i) => {
    const at = `${where} page ${i + 1}`;
    if (Array.isArray(r?.items)) {
      const label = text(r.label);
      const items = r.items.map((l, j) => toPage(l, `${at} link ${j + 1}`)).filter(Boolean);
      if (!label) warn(`${at}: a group needs a label; its links stand without one`);
      if (items.length) groups.push({ label, items });
      else warn(`${at}: the group "${label}" has no links, so it was left out`);
      return;
    }
    const link = toPage(r, at);
    if (!link) return;
    const last = groups[groups.length - 1];
    if (last && !last.label) last.items.push(link);
    else groups.push({ label: '', items: [link] });
  });
  return groups;
}

function toPhoto(raw, where) {
  if (!raw) return null;
  if (typeof raw === 'string') raw = { src: raw };
  const src = text(raw.src);
  if (!src) {
    warn(`${where}: a photo without a src was left out`);
    return null;
  }
  return { src, alt: text(raw.alt), position: text(raw.position) || undefined, focus: text(raw.focus) || undefined };
}

function toSection(raw, used, where) {
  const label = text(raw?.label);
  const href = text(raw?.href);
  if (!label || !href) {
    warn(`${where}: a section needs a label and an address, so it was left out`, raw);
    return null;
  }
  // A key that is safe as an id and unique across everything that opens a panel
  const base = slug(raw.key) || slug(label) || 'section';
  const key = uniqueKey(base, (k) => RESERVED.has(k) || used.has(k));
  if (key !== raw.key) warn(`${where}: key "${raw.key ?? ''}" is used as "${key}"`);
  used.add(key);
  const groups = toGroups(raw.items, key);
  const footer = raw.footer && toLink(raw.footer, `${key} footer`);
  return {
    key,
    label,
    href,
    items: groups.flatMap((g) => g.items),
    groups,
    footer: footer ? { hint: text(raw.footer.hint), ...footer } : null,
    photo: toPhoto(raw.photo, key),
  };
}

/** Checks and completes navigation content (see NavContent). Never throws. */
export function normalizeNav(input) {
  const raw = input && typeof input === 'object' ? input : {};
  const used = new Set();
  // Every name a section can be referred to by: its key as written, and as made safe
  // (the first section to claim a name keeps it)
  const byRef = new Map();
  const sections = [];
  (Array.isArray(raw.sections) ? raw.sections : []).forEach((r, i) => {
    const s = toSection(r, used, `section ${i + 1}`);
    if (!s) return;
    sections.push(s);
    for (const name of [s.key, text(r.key), slug(r.key)]) if (name && !byRef.has(name)) byRef.set(name, s);
  });
  const find = (ref) => byRef.get(text(ref)) ?? byRef.get(slug(ref));
  const donate = raw.donate ? toSection({ key: 'donate', ...raw.donate }, used, 'donate') : null;
  if (donate) for (const name of [donate.key, 'donate']) if (!byRef.has(name)) byRef.set(name, donate);

  const liveSection = raw.live && find(raw.live.section);
  if (raw.live && !liveSection) warn(`live: no section "${raw.live.section}"`);
  const live = liveSection
    ? { section: liveSection.key, label: text(raw.live.label) || FALLBACK.live, href: text(raw.live.href) || liveSection.href }
    : null;

  const tabBar = toTabBar(raw.tabBar, find, used);

  const footer = toFooter(raw.footer, sections, donate, find);

  return Object.freeze({
    sections,
    donate,
    // Only what has pages opens a panel / level; the rest are plain links
    panels: [...sections, donate].filter((s) => s && s.items.length > 0),
    live,
    tabBar,
    account: toAccount(raw.account),
    signIn: toSignIn(raw.signIn),
    footer,
  });
}

/** A bar shortcut's own words, address and drawing (the same for a page and for a variant);
 *  a page opens no card of pages (panel: null; a section's shortcut sets its own). */
function toTab(raw, fallback, key, where) {
  const label = text(raw.label) || fallback?.label || '';
  const href = text(raw.href) || fallback?.href || '';
  const icon = text(raw.icon) || key;
  if (!SHORTCUT_ICONS.has(icon)) warn(`${where}: no drawing "${icon}" (one of: ${[...SHORTCUT_ICONS].join(', ')})`);
  return { key, label, href, icon: SHORTCUT_ICONS.has(icon) ? icon : null, panel: null };
}

/**
 * The bottom bar's shortcuts: each a section ({ section }) or a page ({ key, label, href }),
 * optionally with `before`: what it shows until the person has a milestone. Every shortcut
 * and variant gets its own safe, unique key, so the current page can mark the one on show.
 */
function toTabBar(rawTabs, find, sectionKeys) {
  const taken = new Set(sectionKeys);
  const inBar = new Set();
  const unique = (base) => {
    const key = uniqueKey(base, (k) => taken.has(k));
    taken.add(key);
    return key;
  };
  let tabs = (Array.isArray(rawTabs) ? rawTabs : [])
    .map((t, i) => {
      const where = `tabBar ${i + 1}`;
      let tab;
      if (t?.section) {
        const s = find(t.section);
        if (!s) return void warn(`${where}: no section "${t.section}", so its shortcut was left out`);
        if (inBar.has(s.key)) return void warn(`${where}: "${s.key}" is already in the bar`);
        inBar.add(s.key);
        tab = { ...toTab(t, s, s.key, where), panel: s.items.length ? s : null };
      } else {
        const label = text(t?.label);
        const href = text(t?.href);
        if (!label || !href) return void warn(`${where}: a page shortcut needs a label and an address, so it was left out`, t);
        const key = unique(slug(t.key) || slug(label) || 'tab');
        inBar.add(key);
        tab = toTab(t, null, key, where);
      }
      return { ...tab, before: toBefore(t.before, unique, where) };
    })
    .filter(Boolean);
  if (tabs.length > TAB_SHORTCUTS) {
    warn(`tabBar: the bar holds ${TAB_SHORTCUTS} shortcuts; the rest were left out`);
    tabs = tabs.slice(0, TAB_SHORTCUTS);
  }
  return tabs;
}

/** What a shortcut shows until the person has `milestone`; left out unless it can be shown. */
function toBefore(raw, unique, where) {
  if (!raw) return null;
  const milestone = text(raw.milestone);
  const label = text(raw.label);
  const href = text(raw.href);
  if (!milestone || !label || !href) {
    warn(`${where}: "before" needs a milestone, a label and an address, so it was left out`, raw);
    return null;
  }
  return { milestone, ...toTab(raw, null, unique(slug(raw.key) || slug(label)), `${where} before`) };
}

/** The footer's own group of links (Privacy, Terms), set in the column of the section it is `under`. */
function toTerms(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const links = (Array.isArray(raw.links) ? raw.links : []).map((l, i) => toLink(l, `footer terms link ${i + 1}`)).filter(Boolean);
  const under = text(raw.under);
  const label = text(raw.label);
  if (!links.length || !under) return null;
  return { under, label, links };
}

/**
 * The footer: its words, and the sections it lists (those the content names, else every
 * section and Donate). Missing words are simply left out.
 */
function toFooter(raw, sections, donate, find) {
  const r = Array.isArray(raw) ? { sections: raw } : raw && typeof raw === 'object' ? raw : {};
  const listed = Array.isArray(r.sections)
    ? r.sections.map((ref) => find(ref) || void warn(`footer: no section "${ref}"`)).filter(Boolean)
    : [...sections, donate].filter(Boolean);
  return {
    note: text(r.note),
    quote: text(r.quote),
    social: (Array.isArray(r.social) ? r.social : []).map((s) => ({ key: text(s?.key), label: text(s?.label), href: text(s?.href) })).filter((s) => s.key && s.label),
    // The control that unfolds the columns on a phone, and folds them again
    moreLinks: text(r.moreLinks) || 'More links',
    fewerLinks: text(r.fewerLinks) || 'Fewer links',
    copyright: text(r.copyright),
    sections: [...new Set(listed)],
    terms: toTerms(r.terms),
  };
}

/** The way in: its label falls back (FALLBACK); the welcome, its line and the terms are optional. */
function toSignIn(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const links = (Array.isArray(r.links) ? r.links : []).map((l, i) => toLink(l, `sign-in link ${i + 1}`)).filter(Boolean);
  return {
    label: text(r.label) || FALLBACK.signIn,
    title: text(r.title),
    lede: text(r.lede),
    agree: links.length ? text(r.agree) : '',
    links,
  };
}

/** My Sadhana Space: missing words fall back (FALLBACK), its home to its first page. */
function toAccount(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const items = (Array.isArray(r.items) ? r.items : []).map((l, i) => toLink(l, `account page ${i + 1}`)).filter(Boolean);
  return {
    label: text(r.label) || FALLBACK.account,
    href: text(r.href) || items[0]?.href || '#',
    items,
    signOut: text(r.signOut) || FALLBACK.signOut,
  };
}

/** Until a provider supplies other content, the defaults (navData.js). */
export const NavContentContext = createContext(normalizeNav(DEFAULT_NAV));

/** The navigation content, as normalizeNav() returns it. */
export const useNavContent = () => useContext(NavContentContext);
