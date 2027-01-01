import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { RequestButton } from '../../given/RequestButton.jsx';
import './day-gaze.css';

/**
 * "The Guru knows when you are ready", by day: Gurudev sits in the light of the page itself, the words beside him in ink (on a phone under him). The photograph has no edge:
 * towards the words, over him and at his feet the garden goes out into whatever ground lies behind the section, for the section has none of its own. Given to the page's
 * night instead it is DkGaze.
 *
 * words:   words.guru;  request: words.request
 * photo:   { src, width, height, alt, eyes: { x, y }, face, light: { beside, over } }: the first as DkGaze has them; `light` are the two masks it is seen through, with the
 *          words beside him and under him (paint/light.mjs)
 */
export function DayGaze({ words, request, photo }) {
  const { src, srcSet, width, height, alt, eyes, face, light } = photo;
  return (
    <section
      id="request"
      className="day-gaze"
      aria-labelledby={headingId('request')}
      style={{
        '--day-gaze-eyes-x': eyes.x,
        '--day-gaze-face': face,
        '--day-gaze-shape': width / height,
        '--day-gaze-beside': `url("${light.beside}")`,
        '--day-gaze-over': `url("${light.over}")`,
      }}
    >
      <img ref={litWhenLoaded} className="day-gaze__photo" src={src} srcSet={srcSet} sizes={srcSet && '150vw'} alt={alt ?? ''} width={width} height={height} loading="lazy" decoding="async" />
      <div className="day-gaze__words">
        <h2 id={headingId('request')} className="t-title">{words.heading}</h2>
        <p className="day-gaze__lead t-statement-m">{words.lead}</p>
        <p className="day-gaze__text t-body">{words.text}</p>
        <p className="day-gaze__text t-body">{words.closing}</p>
        <div className="day-gaze__call">
          <RequestButton className="day-gaze__offer" words={request} />
        </div>
      </div>
    </section>
  );
}
