import { ImagePlus } from 'lucide-react';
import { cx } from '../lib/cx.js';
import './photo.css';

/**
 * A photo, or a labelled placeholder that says which photo belongs here.
 * `photo` is an entry from src/assets.js, or a photo from the content: its size (`width`,
 * `height`), when it has one, goes on the <img>, so the browser keeps its shape while it loads.
 */
export function Photo({ photo, className, style, eager = false }) {
  if (photo?.src) {
    return (
      <img
        className={cx('photo', className)}
        src={photo.src}
        alt={photo.alt ?? ''}
        width={photo.width}
        height={photo.height}
        style={{ objectPosition: photo.position, ...style }}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    );
  }
  return (
    <div className={cx('photo photo--placeholder', className)} style={style} role="img" aria-label={photo?.alt}>
      <div className="photo__hint t-meta">
        <ImagePlus aria-hidden="true" />
        <span>{photo?.label ?? 'Photo'}</span>
      </div>
    </div>
  );
}
