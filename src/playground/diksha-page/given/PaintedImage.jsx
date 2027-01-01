/**
 * A painting of the page as one image, or as a <picture> where it has a narrow one of its own for a phone (below 760 px).
 *
 * picture: { src, width, height, srcSet?, narrow?: { src, width, height, srcSet? } }
 * sizes:   for both srcSets ('100vw'; a painting drawn wider than the screen should say how much wider)
 * Other props go to the <img>.
 */
export const NARROW = '(max-width: 759.98px)';

export function PaintedImage({ picture, sizes = '100vw', ...rest }) {
  const { src, width, height, srcSet, narrow } = picture;
  const image = <img src={src} srcSet={srcSet} sizes={srcSet ? sizes : undefined} width={width} height={height} alt="" {...rest} />;
  if (!narrow) return image;
  return (
    <picture>
      <source media={NARROW} srcSet={narrow.srcSet ?? narrow.src} sizes={narrow.srcSet ? sizes : undefined} width={narrow.width} height={narrow.height} />
      {image}
    </picture>
  );
}
