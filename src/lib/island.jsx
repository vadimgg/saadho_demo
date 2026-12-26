import { MarkSetContext } from '#components/icons/markSets.js';

/**
 * A component as Astro puts it on a page. Each interactive part of a page is an island, a React
 * tree of its own, so what React would share through the whole page (the page's mark set) is
 * handed to each: `marks`, which readSection gives every section.
 *
 *   export default island(FaqAsk);   for the .astro wrapper
 *   export function FaqAsk…          for other React components
 */
export function island(Component) {
  function Island({ marks, ...props }) {
    return (
      <MarkSetContext.Provider value={marks}>
        <Component {...props} />
      </MarkSetContext.Provider>
    );
  }
  Island.displayName = `Island(${Component.displayName || Component.name})`;
  return Island;
}
