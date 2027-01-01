import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { RequestButton } from '../RequestButton.jsx';
import './dk-guru.css';

/**
 * "The Guru knows when you are ready": a photograph as wide as the page, the words at one side of it on a dark that is deep where they stand, and the request's button
 * (RequestButton) under them. The seed's sentence is in gold, so the dark under it is deep enough for leaves.
 *
 * words:   words.guru;  request: words.request
 * photo:   { src, width, height, alt, position, positionNarrow? }: where the subject stands; the words' side should be its quiet one
 * side:    which side the words stand at: 'start' (left) or 'end' (right). On a phone they are under the picture
 * sign:    what stands before each confirmation in the window (RequestButton's)
 * dark:    how deep the dark is at the words' edge, 0 to 1 (0.9)
 * onActiveChange: as RequestButton's
 */
export function DkGuru({ words, request, photo, side = 'start', sign, dark = 0.9, onActiveChange }) {
  return (
    <section id="request" className={`dk-guru dk-guru--${side}`} aria-labelledby={headingId('request')} data-nav="dark" style={{ '--dk-guru-dark': dark, '--dk-guru-pos': photo.position, '--dk-guru-pos-narrow': photo.positionNarrow ?? photo.position }}>
      <Photo photo={photo} className="dk-guru__photo" sizes="100vw" style={{ objectPosition: 'var(--dk-guru-pos-now)' }} />
      <div className="container dk-guru__content">
        <div className="dk-guru__words">
          <h2 id={headingId('request')} className="dk-guru__title t-title">{words.heading}</h2>
          <p className="dk-guru__lead t-statement-m">{words.lead}</p>
          <p className="dk-guru__text t-body">{words.text}</p>
          <p className="dk-guru__text t-body">{words.closing}</p>
          <div className="dk-guru__call">
            <RequestButton words={request} sign={sign} onActiveChange={onActiveChange} />
          </div>
        </div>
      </div>
    </section>
  );
}
