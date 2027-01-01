import { useRef } from 'react';
import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { useArrival } from '#lib/hooks.js';
import { DkSpoken } from './DkSpoken.jsx';
import { RequestButton } from '../RequestButton.jsx';
import './dk-gaze.css';

/**
 * "The Guru knows when you are ready": one screen of night in which Gurudev is already there, as large and as near as his face wants to be, with the words at one side
 * of him (heading, the seed's sentence in gold, the text) and the request's button (RequestButton) under them. Nothing opens, nothing is held, no script follows the scroll:
 * each word is there once, and the section is as high as the screen.
 *
 * words:   words.guru;  request: words.request
 * photo:   { src, width, height, alt, eyes: { x, y }, face }: `eyes` is the point between his eyes, across and down as shares of the picture (0 to 1); `face`
 *          is how wide his face is, cheek to cheek, as a share of the picture's width. How large and where he stands on the screen follows from them
 *          (dk-gaze.css, its first lines). Put another photograph in by changing these three.
 * top, bottom: how the section's edges are: 'night' (default): the photograph comes up out of the page's night at its top and sinks into it at its foot, so that a
 *          night section beside it meets the very same ground; 'straight': the photograph runs to the edge. On a phone the foot is always the night,
 *          for the words stand on it
 * side:    'start' (default): he stands at the right, the words at the left; 'end': the other way round. On a phone the words are under him either way
 * sign:    what stands before each confirmation in the window (RequestButton's)
 * onActiveChange: as RequestButton's
 * isLeadSpoken: the seed's sentence is larger, and grows light as one reaches it (DkSpoken)
 */
export function DkGaze({ words, request, photo, side = 'start', top = 'night', bottom = 'night', sign, onActiveChange, isLeadSpoken = false }) {
  const lead = useRef(null);
  const { arrived, mark } = useArrival(lead, 1);
  const { src, srcSet, width, height, alt, eyes, face } = photo;
  return (
    <section
      id="request"
      className={`dk-gaze dk-gaze--${side} dk-gaze--top-${top} dk-gaze--bottom-${bottom}${isLeadSpoken ? ' dk-gaze--spoken' : ''}`}
      aria-labelledby={headingId('request')}
      data-nav="dark"
      style={{ '--dk-gaze-eyes-x': eyes.x, '--dk-gaze-eyes-y': eyes.y, '--dk-gaze-face': face, '--dk-gaze-shape': width / height }}
    >
      <div className="dk-gaze__stage">
        <img ref={litWhenLoaded} className="dk-gaze__photo" src={src} srcSet={srcSet} sizes={srcSet && '100vw'} alt={alt ?? ''} width={width} height={height} loading="lazy" decoding="async" />
        <div className="dk-gaze__shade" />
        <div className="dk-gaze__words">
          <h2 id={headingId('request')} className="t-title">{words.heading}</h2>
          {isLeadSpoken ? (
            <div ref={lead} data-arrived={mark}>
              <DkSpoken className="dk-gaze__said t-statement-l" isLit={arrived} gold>{words.lead}</DkSpoken>
            </div>
          ) : (
            <p className="dk-gaze__lead t-statement-m">{words.lead}</p>
          )}
          <p className="t-body">{words.text}</p>
          <p className="t-body">{words.closing}</p>
          <div className="dk-gaze__call">
            <RequestButton className="dk-gaze__offer" words={request} sign={sign} onActiveChange={onActiveChange} />
          </div>
        </div>
      </div>
    </section>
  );
}
