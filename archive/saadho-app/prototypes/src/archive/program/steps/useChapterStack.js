import { useCallback, useEffect, useLayoutEffect } from 'react';

/**
 * Keeps a deck of stacking cards (StepsChapters) whole as it stacks, and its meters even.
 *
 * Heights: each card is at least as tall as every card before it, written as --card-h on the
 * card, which it takes as its least height. A card held over a taller one would let that one's
 * foot show beneath it; so a card grows only where one before it is taller, and the rest keep
 * their own heights. --card-h also tells the card whether it fits under the header at all: one
 * that doesn't is held by its foot instead (steps-chapters.css), so its last words are read
 * before the next comes over it.
 *
 * Meters: a meter (an element in a card with data-weeks, its number of weeks) lays as many
 * weeks to a row as fit; this evens its rows out (six weeks where four fit: three and three,
 * not four and two), written as --per-row on the meter.
 *
 * Measured as useOneRow measures its row: the deck is marked for a moment (data-measuring,
 * under which the cards drop their least height and the meters fit what they can), each card
 * is asked its own height and each meter how many weeks fit, and the mark comes off before any
 * paint. Measured again on every render, when the deck's width changes and when the fonts
 * arrive (they change the words' lengths).
 *
 * deckRef: the deck, whose children are the cards.
 */
export function useChapterStack(deckRef) {
  const measure = useCallback(() => {
    const deck = deckRef.current;
    if (!deck) return;
    const cards = [...deck.children];
    const meters = [...deck.querySelectorAll('[data-weeks]')];
    deck.dataset.measuring = '';
    const heights = cards.map((card) => card.offsetHeight);
    const fits = meters.map((meter) => getComputedStyle(meter).gridTemplateColumns.split(' ').length);
    delete deck.dataset.measuring;
    let tallest = 0;
    cards.forEach((card, i) => {
      tallest = Math.max(tallest, heights[i]);
      card.style.setProperty('--card-h', `${tallest}px`);
    });
    meters.forEach((meter, i) => {
      const weeks = Number(meter.dataset.weeks);
      const rows = Math.ceil(weeks / fits[i]);
      meter.style.setProperty('--per-row', Math.ceil(weeks / rows));
    });
  }, [deckRef]);

  // Before the paint: what the cards hold may have changed
  useLayoutEffect(measure);

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    // Only a change of width changes the words' lines; the deck's own height follows --card-h
    let width = deck.clientWidth;
    const check = () => {
      if (deck.clientWidth === width) return;
      width = deck.clientWidth;
      measure();
    };
    const ro = 'ResizeObserver' in window ? new ResizeObserver(check) : null;
    ro?.observe(deck);
    document.fonts?.ready.then(measure);
    return () => ro?.disconnect();
  }, [deckRef, measure]);
}
