import { useLayoutEffect } from 'react';

/**
 * Measures how far each word in a box must be scaled to span the box's width (ListIndex's
 * word behind the rows), so a word of three letters and one of eight can both stand across
 * the field: each child gets --fill, the scale that makes it as wide as the box. The parent's
 * CSS scales each word by it, and caps it there.
 *
 * Measured, not worked out from the letters (Devanagari's conjuncts make no two letters one
 * width): each word's own width (offsetWidth, which a scale doesn't change), when it starts,
 * when the box changes width, and when a font arrives (the Devanagari face loads only once
 * such a word is set).
 *
 * boxRef: the box, whose children are the words, each as wide as its letters.
 * words:  what the words say, so a change of content measures again.
 */
export function useWordFit(boxRef, words) {
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let live = true;
    const fit = () => {
      if (!live) return;
      const room = box.clientWidth;
      for (const word of box.children) {
        const own = word.offsetWidth;
        if (own) word.style.setProperty('--fill', (room / own).toFixed(3));
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    const fonts = document.fonts;
    fonts?.addEventListener('loadingdone', fit);
    fonts?.ready.then(fit);
    return () => {
      live = false;
      ro.disconnect();
      fonts?.removeEventListener('loadingdone', fit);
    };
  }, [boxRef, words]);
}
