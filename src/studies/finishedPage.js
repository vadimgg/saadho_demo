import { findPlace, markPlace, onStudyPage, otherAddress } from './place.js';
import { offersStudies, showMenus } from './menusShown.js';
import './study-bar.css';

/*
  The Studies button on the finished pages, where it is on their study pages (Study.jsx), and off:
  pressing it opens this page's study page at the same place, with the menus on. Only while you
  work: astro.config.mjs puts this script on every page in `make dev`, so no page knows of it.
*/
if (!onStudyPage() && offersStudies() && document.querySelector('#main .page-part')) {
  findPlace();
  const bar = document.createElement('div');
  bar.className = 'study-bar';
  bar.innerHTML = '<button type="button" class="study-bar__switch t-label" aria-pressed="false">Studies</button>';
  bar.firstChild.addEventListener('click', () => {
    showMenus(true);
    const study = otherAddress();
    markPlace(study);
    window.location.assign(study);
  });
  document.body.append(bar);
}
