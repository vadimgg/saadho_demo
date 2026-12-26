/**
 * What a screen reader hears when the reader moves along a gallery: the photo they came to,
 * its place and its caption (or, without one, what it shows), said politely once the gallery
 * rests there. Silent until they move, so the page doesn't speak as it loads. Unseen.
 *
 * photos: the gallery's photos
 * told:   the one moved to, or null (useCentre's `told`)
 */
export function GalleryStatus({ photos, told }) {
  const photo = told == null ? null : photos[told];
  return (
    <p className="visually-hidden" aria-live="polite">
      {photo ? `${told + 1} of ${photos.length}: ${photo.caption || photo.alt}` : ''}
    </p>
  );
}
