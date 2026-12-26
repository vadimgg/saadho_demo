import './link-name.css';

/**
 * A page's name as a list of pages shows it, with its note after it (a NavPage's `note`,
 * navContent.js: "Foundational"), a word about the page rather than part of its name, so it
 * is quieter: the small sans, in the line's own tone softened (link-name.css). Each list keeps
 * its own voice and colours, and the note follows them. Every list of a section's pages draws
 * its names through this: the header's panels (ArrowList), the phone menu's levels, the bar's
 * cards and the footer's columns.
 *
 * link: { label, note? }
 */
export function LinkName({ link }) {
  if (!link.note) return link.label;
  return (
    <>
      {link.label} <span className="link-name__note t-meta">{link.note}</span>
    </>
  );
}
