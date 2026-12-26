import { useSyncExternalStore } from 'react';

/*
  Prototype: the bottom bar's look under study, as the study page puts it on <html data-tabbar>
  (StudyProgramPage; tabbar-looks.css). Most looks are CSS alone; the brush looks also draw
  other icons, so the bar reads the look too, and follows it as it changes. Goes with
  TABBAR_LOOKS once a look is chosen.
*/
const root = () => document.documentElement;

function subscribe(onChange) {
  const watch = new MutationObserver(onChange);
  watch.observe(root(), { attributes: true, attributeFilter: ['data-tabbar'] });
  return () => watch.disconnect();
}

/** The look's name on <html>, or null for the default. */
export const useTabbarLook = () => useSyncExternalStore(subscribe, () => root().dataset.tabbar ?? null, () => null);
