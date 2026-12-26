/* Prototype: the pages, chosen by the address's hash (useHashRoute). The real site routes on
   the server and its CMS; this table stands in for it, so it stays at the app's edge.
   A route: { id, match(hash), active (the nav section it marks), href (the page's own address:
   the link the navigation marks as the page you're on, wherever it lists it; null for none),
   Page, props?, Footer }. */
import { lazy } from 'react';
import { PaintedFooter } from './components/footer/PaintedFooter.jsx';
import { mahashivratri } from './pages/program/mahashivratri.js';
import { panchakshari } from './pages/program/panchakshari.js';
import { SatsangPage } from './pages/satsang/SatsangPage.jsx';
import { StudyProgramPage } from './study/StudyProgramPage.jsx';

// Prototype: the designs set aside (src/archive), loaded only when you go there, so none of
// it ships with the pages. The only import of the archive.
const ArchivePage = lazy(() => import('./archive/ArchivePage.jsx').then((m) => ({ default: m.ArchivePage })));

// Every page ends in the painted footer.
// Prototype: the program pages are drawn by StudyProgramPage, the program page with its
// content's choices to try from the address (?study=1); the real one is ProgramPage
export const DEFAULT_ROUTE = {
  id: 'mahashivratri',
  match: () => true,
  active: 'programs',
  href: '#/programs/mahashivratri',
  Page: StudyProgramPage,
  props: { content: mahashivratri },
  Footer: PaintedFooter,
};

// In order: the first that matches wins. #/satsang/live (useSatsangPanels) is still Satsang.
export const ROUTES = [
  { id: 'satsang', match: (hash) => hash.startsWith('#/satsang'), active: 'satsang', href: '#/satsang', Page: SatsangPage, Footer: PaintedFooter },
  {
    id: 'panchakshari',
    match: (hash) => hash.startsWith('#/programs/panchakshari'),
    active: 'programs',
    href: '#/programs/panchakshari',
    Page: StudyProgramPage,
    props: { content: panchakshari },
    Footer: PaintedFooter,
  },
  // No nav section is current in the archive
  { id: 'archive', match: (hash) => hash.startsWith('#/archive'), active: null, href: null, Page: ArchivePage, Footer: PaintedFooter },
  // Until the other pages exist, the address bar's root, #/programs… and the rest land on the
  // newest program, Mahashivratri
  DEFAULT_ROUTE,
];
