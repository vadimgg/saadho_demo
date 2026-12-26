/**
 * Watches which of the page's marked grounds lie under a few places of the screen, telling only
 * when that changes. Nothing is measured while scrolling: an IntersectionObserver watches each
 * place (marks that move, grow or shrink where they stand included), and marks that come or go
 * later are picked up as they do.
 *
 * A ground is marked by what it is:
 *   data-nav="dark"     a dark section, or a dark opening: the header and the bottom bar both turn
 *                       dark over it, and the focus rings in it gold (base.css)
 *   data-nav="picture"  a picture among the words, dark or bright, as a talk's film or a gallery's
 *                       row is: the bottom bar alone turns dark, where one fills half the ground
 *                       beneath it or more
 *
 * kinds:  the marks to watch for, ['dark', 'picture']
 * places: () => [{ x, y, width }, …], each 1px high, in px of the screen; read as it starts and
 *         whenever `again` is called
 * tell:   (kinds under each place, in order: [Set, …]) => void
 * Returns { again, stop }.
 */
export function watchMarks({ kinds, places, tell }) {
  const wanted = kinds.map((kind) => `[data-nav="${kind}"]`).join();
  let watching = [];
  let marked = [];

  const stopWatching = () => {
    watching.forEach((io) => io.disconnect());
    watching = [];
  };

  function again() {
    stopWatching();
    marked = [...document.querySelectorAll(wanted)];
    // As wide as the page is, its scrollbar left out, as the observers' screen is
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const at = places();
    const under = at.map(() => new Set());
    const told = new Set();
    const say = () => tell(under.map((marks) => new Set([...marks].map((el) => el.dataset.nav))));
    if (!marked.length) return say();
    watching = at.map(({ x, y, width }, i) => {
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) under[i].add(e.target);
            else under[i].delete(e.target);
          }
          // Not before every place has been looked at once
          told.add(i);
          if (told.size === at.length) say();
        },
        { rootMargin: `${-y}px ${-(vw - x - width)}px ${-(vh - y - 1)}px ${-x}px` },
      );
      marked.forEach((el) => io.observe(el));
      return io;
    });
  }

  // Watch again only when the set of marks changes
  const mo = new MutationObserver(() => {
    const now = document.querySelectorAll(wanted);
    if (now.length !== marked.length || [...now].some((el, i) => el !== marked[i])) again();
  });
  mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-nav'] });
  again();

  return {
    again,
    stop() {
      mo.disconnect();
      stopWatching();
    },
  };
}
