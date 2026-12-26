import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { BAR_LOOK } from '../components/nav/tabbar/barLook.js';
import { usePageTheme } from '../lib/pageTheme.js';
import { jumpToSection } from '../lib/sectionJump.js';
// The study's switcher, and its themes to compare against: the archive leans on the study layer,
// so a study folded away keeps StudySwitcher and moves its themes' list here
import { StudySwitcher } from '../study/StudySwitcher.jsx';
import { THEMES } from '../study/study.js';
import { archive as c } from './content.js';
import {
  ARCHIVED_BAR_LOOKS,
  ARCHIVED_CLOSINGS,
  ARCHIVED_MENU_ICONS,
  ARCHIVED_NOTES,
  ARCHIVED_SECTIONS,
  ARCHIVED_THEMES,
} from './designs.js';
import { HimalayaFooter } from './footer/HimalayaFooter.jsx';
import { ArchiveChapter } from './gallery/ArchiveChapter.jsx';
import { ArchiveChips } from './gallery/ArchiveChips.jsx';
import { ArchiveExhibit } from './gallery/ArchiveExhibit.jsx';
import { ArchiveIndex } from './gallery/ArchiveIndex.jsx';
import { ArchiveLooks } from './gallery/ArchiveLooks.jsx';
import { SectionNav } from './nav/section/SectionNav.jsx';
import { toSectionNav } from './nav/section/sectionNavContent.js';
import { PAGE_THEMES, SAMPLE_CTA, closingSample, liveClosings, liveDesigns, sectionSample } from './samples.js';
import '../study/theme-studies.css';
import './themes.css';
import './nav/tabbar-looks.css';
import './nav/menu-icons.css';
import './archive-page.css';

// The Menu's live drawing, which puts nothing on <html>
const LIVE_MENU_ICON = 'logo-waves';
// The gallery's own way about: the archived section navigator over its chapters, on unless asked off
const NAV_STATES = ['on', 'join', 'off'];
const NAV_MARKS = ['rules', 'none'];

const INDEX_ID = 'archive-index';
const chapterId = (key) => `archive-${key}`;
const exhibitId = (key, name) => `archive-${key}--${name}`;
/** `text` with each {name} filled from `values` */
const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, v), text);
/** A live design as an "In use" pill: the pages wearing it, or that only the study tries it */
const toChip = ({ design, pages, href }) => ({ key: design, label: design, note: pages.length ? pages.join(', ') : c.inStudy, href });

/* The chapters of exhibits: each kind of section with designs set aside, then the closing calls
   and the footers. code: the name the study and the code know it by; sample(id): what an
   exhibit is drawn with, { page?, props }; live(): the designs worn in its place now, each a
   pill to see it there */
const EXHIBITS = {
  ...Object.fromEntries(
    Object.entries(ARCHIVED_SECTIONS).map(([kind, designs]) => [
      kind,
      {
        code: kind,
        designs,
        notes: ARCHIVED_NOTES[kind],
        sample: (id) => sectionSample(kind, id),
        live: () => liveDesigns(kind).map(toChip),
      },
    ]),
  ),
  closing: {
    code: 'closing',
    designs: ARCHIVED_CLOSINGS,
    notes: ARCHIVED_NOTES.closing,
    sample: closingSample,
    live: () => liveClosings().map(toChip),
  },
  footer: {
    designs: { himalaya: HimalayaFooter },
    notes: { himalaya: c.footerNote },
    sample: () => ({ props: {} }),
    live: () => [{ key: 'painted', label: 'painted', note: c.everyPage, href: '#/' }],
  },
};

/** `asked` when it is one of `choices`, else the first of them. */
const pick = (asked, choices) => (choices.includes(asked) ? asked : choices[0]);

/**
 * Prototype: the archive (#/archive, src/routes.js), every design set aside on one page, to look
 * back on, bring back, or borrow from for a new page. An index first, by what each part of a
 * page does (content.js groups); then one chapter per part: what it is for, the designs pages
 * wear in its place now (each a link to see it there), and the designs set aside, each an
 * exhibit (ArchiveExhibit): a plate naming it and saying what it looks like, then the design
 * itself, drawn with a real page's words (samples.js).
 *
 * Under the header the archived section navigator (SectionNav) runs over the chapters: it names
 * the kind of section being looked at and has every chapter a tap away. It answers the
 * gallery's jumps too (lib/sectionJump.js), so a chapter lands clear of it.
 *
 * The looks that dress every page rather than a section (the colour theme, the bottom bar, its
 * Menu's drawing, the section navigator's form) have a chapter of their own, whose choices, like the
 * Archive pill's, put a look on this whole page, kept in the address (?theme=, ?tabbar=,
 * ?menuicon=, ?sectionnav=, ?navmark=). The pill also goes to any chapter. Leaving, the site's
 * own bar and Menu come back.
 */
export function ArchivePage() {
  const [search, setSearch] = useState(() => window.location.search);
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const themes = [...THEMES, ...Object.keys(ARCHIVED_THEMES)];
  const bars = [BAR_LOOK, ...Object.keys(ARCHIVED_BAR_LOOKS)];
  const menuIcons = [LIVE_MENU_ICON, ...Object.keys(ARCHIVED_MENU_ICONS)];
  const theme = pick(params.get('theme'), themes);
  const bar = pick(params.get('tabbar'), bars);
  const menuIcon = pick(params.get('menuicon'), menuIcons);
  const nav = pick(params.get('sectionnav'), NAV_STATES);
  const mark = pick(params.get('navmark'), NAV_MARKS);

  usePageTheme(theme);
  // The bar's look and its Menu's drawing on <html>, as App puts the site's own; the site's
  // come back as the page goes. The plain bar (default) is no look at all.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (bar === 'default') delete root.dataset.tabbar;
    else root.dataset.tabbar = bar;
    return () => {
      root.dataset.tabbar = BAR_LOOK;
    };
  }, [bar]);
  useLayoutEffect(() => {
    if (menuIcon === LIVE_MENU_ICON) return;
    const root = document.documentElement;
    root.dataset.menuIcon = menuIcon;
    return () => delete root.dataset.menuIcon;
  }, [menuIcon]);

  // Keep the address in step with the choice, without a new history entry (as StudyProgramPage)
  const choose = useCallback((key, value) => {
    const url = new URL(window.location.href);
    url.searchParams.set(key, value);
    window.history.replaceState(window.history.state, '', url);
    setSearch(url.search);
  }, []);

  // Every chapter in the index's order, with the group it belongs to
  const chapters = c.groups.flatMap((group) => group.chapters.map((key) => ({ key, group: group.title, ...c.chapters[key] })));
  const countOf = (key) => EXHIBITS[key] && fill(c.count, { count: Object.keys(EXHIBITS[key].designs).length });
  const index = c.groups.map((group) => ({
    title: group.title,
    chapters: group.chapters.map((key) => ({ key, ...c.chapters[key], code: EXHIBITS[key]?.code, count: countOf(key) })),
  }));
  const toIndex = { label: c.top, onClick: () => jumpToSection(INDEX_ID) };

  // The looks, each with its options in a line: a live one says where it is worn
  const wornBy = (pages) => fill(c.wornBy, { pages });
  const themePages = (name) => (PAGE_THEMES[name] ?? []).map((p) => p.name).join(', ');
  const looks = [
    {
      key: 'theme',
      current: theme,
      options: themes.map((name) => ({
        name,
        note: ARCHIVED_THEMES[name] ?? (themePages(name) ? wornBy(themePages(name)) : c.inStudy),
      })),
    },
    {
      key: 'tabbar',
      current: bar,
      options: bars.map((name) => ({ name, note: ARCHIVED_BAR_LOOKS[name] ?? wornBy(c.everyPage) })),
    },
    {
      key: 'menuicon',
      current: menuIcon,
      options: menuIcons.map((name) => ({ name, note: ARCHIVED_MENU_ICONS[name] ?? wornBy(c.everyPage) })),
    },
    { key: 'sectionnav', current: nav, options: NAV_STATES.map((name) => ({ name, note: c.navNotes[name] })) },
    { key: 'navmark', current: mark, options: NAV_MARKS.map((name) => ({ name, note: c.markNotes[name] })) },
  ].map((look) => ({ ...look, ...c.looks[look.key], onChoose: (value) => choose(look.key, value) }));

  // The section navigator over the gallery's chapters, each named for what it is
  const sectionNav =
    nav === 'off'
      ? null
      : toSectionNav(
          { sectionNav: { mark, ...(nav === 'join' && { join: c.join }) }, cta: SAMPLE_CTA },
          chapters.map(({ key, title }) => ({ id: chapterId(key), label: title })),
        );

  const pillRows = [
    {
      key: 'goto',
      label: c.goTo,
      choices: chapters.map(({ title }) => title),
      current: null,
      onChoose: (title) => jumpToSection(chapterId(chapters.find((ch) => ch.title === title).key)),
      close: true,
    },
    ...looks.map(({ key, title, options, current, onChoose }) => ({ key, label: title, choices: options.map((o) => o.name), current, onChoose })),
  ];

  return (
    <main id="main" className="archive">
      <header className="archive__head container">
        <p className="archive__eyebrow t-label">{c.eyebrow}</p>
        <h1 className="t-title">{c.title}</h1>
        <p className="archive__intro t-lede">{c.intro}</p>
        <p className="archive__guide t-body">{c.guide}</p>
      </header>
      <ArchiveIndex id={INDEX_ID} title={c.map} groups={index} onGo={(key) => jumpToSection(chapterId(key))} />
      {sectionNav && <SectionNav {...sectionNav} />}
      {chapters.map(({ key, group, title, purpose }) => {
        if (key === 'looks') {
          return (
            <ArchiveChapter key={key} id={chapterId(key)} group={group} title={title} purpose={purpose} back={toIndex}>
              <ArchiveLooks looks={looks} />
            </ArchiveChapter>
          );
        }
        const exhibits = EXHIBITS[key];
        const names = Object.keys(exhibits.designs);
        return (
          <ArchiveChapter
            key={key}
            id={chapterId(key)}
            group={group}
            title={title}
            code={exhibits.code}
            purpose={purpose}
            back={toIndex}
            facts={[
              { key: 'live', label: c.inUse, content: <ArchiveChips label={c.inUse} items={exhibits.live()} /> },
              {
                key: 'aside',
                label: c.setAside,
                content: (
                  <ArchiveChips
                    label={c.setAside}
                    items={names.map((name) => ({ key: name, label: name, onClick: () => jumpToSection(exhibitId(key, name)) }))}
                  />
                ),
              },
            ]}
          >
            {names.map((name, i) => {
              const { page, props } = exhibits.sample(`${chapterId(key)}-${name}`);
              return (
                <ArchiveExhibit
                  key={name}
                  id={exhibitId(key, name)}
                  Design={exhibits.designs[name]}
                  props={props}
                  plate={{
                    name,
                    position: fill(c.position, { n: i + 1, count: names.length }),
                    note: exhibits.notes?.[name],
                    source: page && fill(c.sample, { page }),
                  }}
                  back={{ label: fill(c.back, { chapter: title }), onClick: () => jumpToSection(chapterId(key)) }}
                  broken={c.broken}
                />
              );
            })}
          </ArchiveChapter>
        );
      })}
      <StudySwitcher label={c.eyebrow} rows={pillRows} />
    </main>
  );
}
